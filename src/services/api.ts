import axios from 'axios'

export const pokeApi = axios.create({
  baseURL: 'https://pokeapi.co/api/v2',
})

export type NamedApiResource = {
  name: string
  url: string
}

export type PaginatedResponse = {
  count: number
  next: string | null
  previous: string | null
  results: NamedApiResource[]
}

export type LocalizedName = {
  name: string
  language: NamedApiResource
}

/** Uma página de uma listagem paginada. */
export type ListPage<T> = {
  results: T[]
  hasMore: boolean
}

export type FetchListParams = {
  offset: number
  limit: number
}

/** Busca uma página de um endpoint de listagem e carrega os detalhes de cada item. */
export async function fetchDetailedPage<T>(
  endpoint: string,
  { offset, limit }: FetchListParams,
  fetchDetails: (resource: NamedApiResource) => Promise<T>,
): Promise<ListPage<T>> {
  const { data } = await pokeApi.get<PaginatedResponse>(endpoint, {
    params: { offset, limit },
  })

  return {
    results: await Promise.all(data.results.map(fetchDetails)),
    hasMore: data.next !== null,
  }
}

/** Nome em inglês (a PokéAPI não tem português para itens). */
export function getEnglishName(names: LocalizedName[], fallback: string) {
  return names.find(({ language }) => language.name === 'en')?.name ?? fallback
}

// Lista completa (só nome e URL) de cada endpoint, baixada uma vez para a busca.
const resourceIndexCache = new Map<string, Promise<NamedApiResource[]>>()

export function fetchResourceIndex(endpoint: string) {
  let index = resourceIndexCache.get(endpoint)

  if (!index) {
    index = pokeApi
      .get<PaginatedResponse>(endpoint, { params: { limit: 100000 } })
      .then(({ data }) => data.results)
    // Se falhar, a próxima busca tenta de novo.
    index.catch(() => resourceIndexCache.delete(endpoint))
    resourceIndexCache.set(endpoint, index)
  }

  return index
}

/** Slug da PokéAPI em Title Case: "water-stone" → "Water Stone". */
export function formatSlug(slug: string) {
  return slug.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

/** Id do recurso, tirado da URL (ex.: .../pokemon/25/ → 25). */
export function getResourceId({ url }: NamedApiResource) {
  return Number(url.split('/').filter(Boolean).at(-1))
}

/**
 * Recursos vizinhos (anterior e próximo) na listagem completa do endpoint. Os ids têm
 * buracos (ex.: o item 667 não existe), então não dá para só somar 1.
 */
export async function fetchResourceNeighbors(endpoint: string, id: number) {
  const index = await fetchResourceIndex(endpoint)
  const position = index.findIndex((resource) => getResourceId(resource) === id)

  return {
    previous: position > 0 ? index[position - 1] : null,
    next: position >= 0 && position < index.length - 1 ? index[position + 1] : null,
  }
}

/** Só letras e números, sem acento: "Poké Ball" e "poke-ball" viram "pokeball". */
function normalizeSearch(text: string) {
  return text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

/**
 * Busca no nome de todos os recursos do endpoint. Um termo só com números (aceita "#")
 * também encontra o recurso por id. O id exato e os nomes que começam com o termo vêm
 * primeiro.
 */
export async function searchResources(endpoint: string, term: string) {
  const query = normalizeSearch(term)
  if (!query) return []

  const id = /^#?\d+$/.test(term.trim()) ? Number(term.trim().replace('#', '')) : null

  const ranked = (await fetchResourceIndex(endpoint)).flatMap((resource) => {
    const name = normalizeSearch(resource.name)
    if (id !== null && getResourceId(resource) === id) return [{ resource, rank: 0 }]
    if (name === query) return [{ resource, rank: 0 }]
    if (name.startsWith(query)) return [{ resource, rank: 1 }]
    if (name.includes(query)) return [{ resource, rank: 2 }]
    return []
  })

  // O sort é estável: dentro de cada grupo fica a ordem da API (por id).
  return ranked.sort((a, b) => a.rank - b.rank).map(({ resource }) => resource)
}

/** Como fetchDetailedPage, mas paginando uma lista de recursos já conhecida. */
export async function fetchResourcesPage<T>(
  resources: NamedApiResource[],
  { offset, limit }: FetchListParams,
  fetchDetails: (resource: NamedApiResource) => Promise<T>,
): Promise<ListPage<T>> {
  const page = resources.slice(offset, offset + limit)

  return {
    results: await Promise.all(page.map(fetchDetails)),
    hasMore: offset + limit < resources.length,
  }
}

/**
 * Função de página para usePaginatedList: a listagem normal do endpoint ou, com um termo,
 * só os recursos encontrados na busca.
 */
export function createListFetcher<T>(
  endpoint: string,
  term: string,
  fetchDetails: (resource: NamedApiResource) => Promise<T>,
) {
  if (!term.trim()) {
    return (params: FetchListParams) => fetchDetailedPage(endpoint, params, fetchDetails)
  }

  const matches = searchResources(endpoint, term)
  return async (params: FetchListParams) => fetchResourcesPage(await matches, params, fetchDetails)
}
