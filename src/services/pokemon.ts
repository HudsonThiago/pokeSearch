import {
  fetchDetailedPage,
  fetchResourcesPage,
  getResourceId,
  pokeApi,
  searchResources,
  type FetchListParams,
  type ListPage,
  type NamedApiResource,
  type PaginatedResponse,
} from './api'

type PokemonResponse = {
  id: number
  name: string
  types: { slot: number; type: NamedApiResource }[]
  species: NamedApiResource
  sprites: {
    front_default: string | null
    front_shiny: string | null
    other?: {
      'official-artwork'?: { front_default: string | null; front_shiny: string | null }
    }
  }
}

type PokemonDetailsResponse = PokemonResponse & {
  /** Em decímetros. */
  height: number
  /** Em hectogramas. */
  weight: number
  cries: { latest: string | null; legacy: string | null }
  abilities: { ability: NamedApiResource; is_hidden: boolean; slot: number }[]
  stats: { base_stat: number; effort: number; stat: NamedApiResource }[]
}

type PokemonMovesResponse = {
  moves: {
    move: NamedApiResource
    version_group_details: {
      level_learned_at: number
      move_learn_method: NamedApiResource
      version_group: NamedApiResource
    }[]
  }[]
}

type PokemonSpeciesResponse = {
  varieties: { is_default: boolean; pokemon: NamedApiResource }[]
  flavor_text_entries: { flavor_text: string; language: NamedApiResource }[]
  evolution_chain: { url: string } | null
  egg_groups: NamedApiResource[]
}

export type PokemonSummary = {
  id: number
  /** Número na Pokédex nacional (para formas alternativas é diferente do id). */
  speciesId: number
  name: string
  imageUrl: string | null
  types: string[]
}

export type PokemonStat = {
  name: string
  value: number
  /** EVs deste status que o Pokémon dá ao ser derrotado (EV yield). */
  effort: number
}

export type PokemonAbilityRef = {
  name: string
  isHidden: boolean
}

export type PokemonVariety = {
  /** Id da forma (formas alternativas têm ids acima de 10000). */
  id: number
  name: string
  isDefault: boolean
  /** Arte oficial pelo id, sem precisar buscar cada forma. Algumas formas não têm. */
  imageUrl: string
}

/** Um golpe e um jeito de aprendê-lo (o mesmo golpe pode aparecer em mais de um método). */
export type PokemonMoveRef = {
  /** Slug do golpe. */
  name: string
  /** Slug do método na PokéAPI (level-up, machine, egg, tutor...). */
  method: string
  /** Nível em que aprende no jogo mais recente; 0 fora do level-up ou ao evoluir. */
  level: number
}

export type PokemonDetails = PokemonSummary & {
  shinyImageUrl: string | null
  cryUrl: string | null
  /** Em metros. */
  height: number
  /** Em quilos. */
  weight: number
  stats: PokemonStat[]
  abilities: PokemonAbilityRef[]
  varieties: PokemonVariety[]
  /** Descrição da Pokédex dos jogos mais recentes, em inglês (a PokéAPI não tem português). */
  description: string | null
  evolutionChainUrl: string | null
  /** Nomes dos egg groups da espécie (ex.: monster, dragon). */
  eggGroups: string[]
}

function getIdFromUrl(url: string) {
  return Number(url.split('/').filter(Boolean).pop())
}

function toPokemonSummary(pokemon: PokemonResponse): PokemonSummary {
  return {
    id: pokemon.id,
    speciesId: getIdFromUrl(pokemon.species.url),
    name: pokemon.name,
    imageUrl:
      pokemon.sprites.other?.['official-artwork']?.front_default ??
      pokemon.sprites.front_default,
    types: [...pokemon.types]
      .sort((a, b) => a.slot - b.slot)
      .map(({ type }) => type.name),
  }
}

export async function fetchPokemon(nameOrId: string | number): Promise<PokemonSummary> {
  const { data } = await pokeApi.get<PokemonResponse>(`/pokemon/${nameOrId}`)
  return toPokemonSummary(data)
}

/**
 * Listagem de Pokémon filtrada por nome ou número; sem termo, a Pokédex inteira. Só as
 * formas padrão: as variações (ids acima do número de espécies, ex.: megas e formas
 * regionais) aparecem apenas pelo filtro de forma.
 */
export function createPokemonListFetcher(term: string) {
  const fetchDetails = ({ name }: NamedApiResource) => fetchPokemon(name)

  if (!term.trim()) {
    return async ({ offset, limit }: FetchListParams): Promise<ListPage<PokemonSummary>> => {
      // As formas padrão vêm primeiro na listagem (ids 1..count); as variações depois.
      const count = await fetchSpeciesCount()
      const pageLimit = Math.min(limit, count - offset)
      if (pageLimit <= 0) return { results: [], hasMore: false }

      const page = await fetchDetailedPage('/pokemon', { offset, limit: pageLimit }, fetchDetails)
      return { results: page.results, hasMore: offset + pageLimit < count }
    }
  }

  const matches = Promise.all([searchResources('/pokemon', term), fetchSpeciesCount()]).then(
    ([resources, count]) => resources.filter((resource) => getResourceId(resource) <= count),
  )
  return async (params: FetchListParams) => fetchResourcesPage(await matches, params, fetchDetails)
}

function getLatestDescription(species: PokemonSpeciesResponse) {
  // As entradas vêm em ordem de jogo: a última em inglês é a mais recente.
  const entry = species.flavor_text_entries.findLast(({ language }) => language.name === 'en')
  // O texto dos jogos vem com quebras de linha e de página (\f) no meio das frases.
  return entry?.flavor_text.replace(/\s+/g, ' ').trim() || null
}

/**
 * Um registro por golpe e método, juntando todos os jogos. O nível vem do jogo mais recente
 * em que o golpe é aprendido por aquele método (os ids de version group seguem a ordem dos
 * jogos).
 */
function getMoveRefs(moves: PokemonMovesResponse['moves']): PokemonMoveRef[] {
  const latest = new Map<string, PokemonMoveRef & { versionGroup: number }>()

  for (const { move, version_group_details } of moves) {
    for (const detail of version_group_details) {
      const method = detail.move_learn_method.name
      const versionGroup = getIdFromUrl(detail.version_group.url)
      const key = `${move.name}/${method}`
      const current = latest.get(key)

      if (!current || versionGroup > current.versionGroup) {
        latest.set(key, { name: move.name, method, level: detail.level_learned_at, versionGroup })
      }
    }
  }

  return [...latest.values()].map(({ name, method, level }) => ({ name, method, level }))
}

const movesCache = new Map<number, Promise<PokemonMoveRef[]>>()

/**
 * Todos os golpes que o Pokémon (pelo id da forma) aprende, em qualquer jogo, por método.
 * Fica fora de fetchPokemonDetails: só é buscado quando o usuário pede para ver.
 */
export function fetchPokemonMoves(id: number) {
  let moves = movesCache.get(id)

  if (!moves) {
    moves = pokeApi
      .get<PokemonMovesResponse>(`/pokemon/${id}`)
      .then(({ data }) => getMoveRefs(data.moves))
    // Se falhar, tira do cache para tentar de novo na próxima vez.
    moves.catch(() => movesCache.delete(id))
    movesCache.set(id, moves)
  }

  return moves
}

export async function fetchPokemonDetails(nameOrId: string | number): Promise<PokemonDetails> {
  const { data } = await pokeApi.get<PokemonDetailsResponse>(`/pokemon/${nameOrId}`)
  const { data: species } = await pokeApi.get<PokemonSpeciesResponse>(data.species.url)

  return {
    ...toPokemonSummary(data),
    shinyImageUrl:
      data.sprites.other?.['official-artwork']?.front_shiny ?? data.sprites.front_shiny,
    cryUrl: data.cries.latest ?? data.cries.legacy,
    height: data.height / 10,
    weight: data.weight / 10,
    stats: data.stats.map(({ stat, base_stat, effort }) => ({
      name: stat.name,
      value: base_stat,
      effort,
    })),
    abilities: [...data.abilities]
      .sort((a, b) => a.slot - b.slot)
      .map(({ ability, is_hidden }) => ({ name: ability.name, isHidden: is_hidden })),
    description: getLatestDescription(species),
    evolutionChainUrl: species.evolution_chain?.url ?? null,
    eggGroups: species.egg_groups.map(({ name }) => name),
    varieties: species.varieties.map(({ pokemon, is_default }) => {
      const id = getIdFromUrl(pokemon.url)
      return {
        id,
        name: pokemon.name,
        isDefault: is_default,
        imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
      }
    }),
  }
}

let speciesCount: Promise<number> | undefined

/** Quantidade de Pokémon na Pokédex nacional (último número). */
export function fetchSpeciesCount() {
  speciesCount ??= pokeApi
    .get<PaginatedResponse>('/pokemon-species', { params: { limit: 1 } })
    .then(({ data }) => data.count)
  speciesCount.catch(() => (speciesCount = undefined))
  return speciesCount
}

type PokemonBuildResponse = {
  abilities: { ability: NamedApiResource; is_hidden: boolean; slot: number }[]
  moves: { move: NamedApiResource }[]
  species: NamedApiResource
  stats: { base_stat: number; stat: NamedApiResource }[]
}

type PokemonGenderResponse = {
  /** Chance de ser fêmea em oitavos; -1 para Pokémon sem gênero. */
  gender_rate: number
  varieties: { is_default: boolean; pokemon: NamedApiResource }[]
}

/** Gêneros que a espécie pode ter: os dois, só um (ex.: Chansey) ou nenhum (ex.: Magnemite). */
export type GenderOptions = { male: boolean; female: boolean }

/** O que dá para escolher para o Pokémon no time: habilidades, golpes e gênero. */
export type PokemonBuildOptions = {
  /** Formas da espécie (mega, regionais...), na ordem da PokéAPI. */
  varieties: { name: string; isDefault: boolean }[]
  abilities: PokemonAbilityRef[]
  /** Slugs dos golpes que ele aprende, em ordem alfabética. */
  moves: string[]
  genders: GenderOptions
  /** Status base por nome (hp, attack...). */
  baseStats: Record<string, number>
}

const buildOptionsCache = new Map<number, Promise<PokemonBuildOptions>>()

export function fetchPokemonBuildOptions(id: number) {
  let options = buildOptionsCache.get(id)

  if (!options) {
    options = (async () => {
      const { data } = await pokeApi.get<PokemonBuildResponse>(`/pokemon/${id}`)
      const { data: species } = await pokeApi.get<PokemonGenderResponse>(data.species.url)
      const rate = species.gender_rate

      return {
        abilities: [...data.abilities]
          .sort((a, b) => a.slot - b.slot)
          .map(({ ability, is_hidden }) => ({ name: ability.name, isHidden: is_hidden })),
        moves: data.moves.map(({ move }) => move.name).sort(),
        genders: { male: rate >= 0 && rate < 8, female: rate > 0 },
        baseStats: Object.fromEntries(data.stats.map(({ stat, base_stat }) => [stat.name, base_stat])),
        varieties: species.varieties.map(({ pokemon, is_default }) => ({
          name: pokemon.name,
          isDefault: is_default,
        })),
      }
    })()
    // Se falhar, tira do cache para tentar de novo na próxima vez.
    options.catch(() => buildOptionsCache.delete(id))
    buildOptionsCache.set(id, options)
  }

  return options
}

/** Arte oficial shiny pelo id, sem precisar buscar o Pokémon de novo. */
export function getShinyImageUrl(id: number) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`
}
