import {
  createListFetcher,
  fetchResourceNeighbors,
  formatSlug,
  getEnglishName,
  getResourceId,
  pokeApi,
  searchResources,
  type LocalizedName,
  type NamedApiResource,
} from './api'

type ItemResponse = {
  id: number
  name: string
  names: LocalizedName[]
  category: NamedApiResource
  sprites: { default: string | null }
}

type ItemCategoryResponse = {
  pocket: NamedApiResource
}

export type ItemSummary = {
  id: number
  name: string
  imageUrl: string | null
  category: string
  /** Bolso da mochila (pokeballs, medicine, machines...). */
  pocket: string
}

// As categorias se repetem muito entre os itens: cada uma é buscada uma vez só.
const pocketByCategory = new Map<string, Promise<string>>()

function fetchCategoryPocket(category: NamedApiResource) {
  let pocket = pocketByCategory.get(category.name)

  if (!pocket) {
    pocket = pokeApi
      .get<ItemCategoryResponse>(`/item-category/${category.name}`)
      .then(({ data }) => data.pocket.name)
    // Se falhar, tira do cache para tentar de novo na próxima vez.
    pocket.catch(() => pocketByCategory.delete(category.name))
    pocketByCategory.set(category.name, pocket)
  }

  return pocket
}

export async function fetchItem(nameOrId: string | number): Promise<ItemSummary> {
  const { data } = await pokeApi.get<ItemResponse>(`/item/${nameOrId}`)

  return {
    id: data.id,
    name: getEnglishName(data.names, data.name.replaceAll('-', ' ')),
    imageUrl: data.sprites.default,
    category: data.category.name,
    pocket: await fetchCategoryPocket(data.category),
  }
}

/** Listagem de itens filtrada pelo nome; sem termo, todos os itens. */
export function createItemListFetcher(term: string) {
  // Pelo id: alguns itens têm o mesmo nome (ex.: roseli-berry é o 723 e o 2279).
  return createListFetcher('/item', term, (item) => fetchItem(getResourceId(item)))
}

type ItemDetailsResponse = ItemResponse & {
  fling_power: number | null
  attributes: NamedApiResource[]
  effect_entries: { effect: string; short_effect: string; language: NamedApiResource }[]
  flavor_text_entries: { text: string; language: NamedApiResource; version_group: NamedApiResource }[]
  prices: {
    purchase_price: number
    sell_price: number
    currency: NamedApiResource
    version_group: NamedApiResource
  }[]
  held_by_pokemon: {
    pokemon: NamedApiResource
    version_details: { rarity: number; version: NamedApiResource }[]
  }[]
  machines: { machine: { url: string }; version_group: NamedApiResource }[]
}

type MachineResponse = {
  move: NamedApiResource
}

export type ItemHolder = {
  id: number
  name: string
  imageUrl: string
  /** Chance (%) de o Pokémon selvagem estar segurando o item, no jogo mais recente. */
  rarity: number
}

export type ItemDetails = ItemSummary & {
  /** Nome na PokéAPI (ex.: "cheri-berry"). */
  slug: string
  /** Texto dos jogos mais recentes, em inglês (a PokéAPI não tem português). */
  description: string | null
  /** Efeito completo, em inglês. */
  effect: string | null
  attributes: string[]
  /** Preço na loja no jogo mais recente que vende o item, em Pokédólares. */
  price: { purchase: number; sell: number; versionGroup: string } | null
  /** Dano do item quando arremessado com o golpe Fling. */
  flingPower: number | null
  heldBy: ItemHolder[]
  /** Golpe ensinado, para TMs, HMs e TRs (no jogo mais recente). */
  machineMove: { name: string; versionGroup: string } | null
}

/** Texto em inglês mais recente; com versionGroup, só o texto daquele jogo. */
function getLatestDescription(
  entries: ItemDetailsResponse['flavor_text_entries'],
  versionGroup?: string,
) {
  // Os textos vêm em ordem de jogo. Alguns jogos recentes trazem "N/A" no lugar do texto.
  const entry = entries.findLast(
    ({ language, text, version_group }) =>
      language.name === 'en' &&
      text.trim() !== 'N/A' &&
      (!versionGroup || version_group.name === versionGroup),
  )
  return entry?.text.replace(/\s+/g, ' ').trim() || null
}

/**
 * Entrada do jogo mais recente. A PokéAPI lista as versões japonesas antigas (Red/Green e
 * Blue do Japão) no fim, com ids altos: elas ficam de fora. Entre as outras, vale o maior
 * id de version group.
 */
function findLatest<T extends { version_group: NamedApiResource }>(entries: T[]) {
  return entries
    .filter(({ version_group }) => !version_group.name.endsWith('-japan'))
    .reduce<T | undefined>(
      (latest, entry) =>
        !latest || getResourceId(entry.version_group) > getResourceId(latest.version_group)
          ? entry
          : latest,
      undefined,
    )
}

async function fetchMachineMove(machines: ItemDetailsResponse['machines']) {
  // A mesma TM ensina golpes diferentes em cada geração: vale o jogo mais recente.
  const latest = findLatest(machines)
  if (!latest) return null

  const { data } = await pokeApi.get<MachineResponse>(latest.machine.url)
  return { name: formatSlug(data.move.name), versionGroup: formatSlug(latest.version_group.name) }
}

export async function fetchItemDetails(nameOrId: string | number): Promise<ItemDetails> {
  const { data } = await pokeApi.get<ItemDetailsResponse>(`/item/${nameOrId}`)
  const [pocket, machineMove] = await Promise.all([
    fetchCategoryPocket(data.category),
    // Sem o golpe a página continua funcionando.
    fetchMachineMove(data.machines).catch(() => null),
  ])

  const effect = data.effect_entries.find(({ language }) => language.name === 'en')
  // Cada geração usa a mesma TM para um golpe diferente, e o efeito da PokéAPI é de uma
  // geração antiga. Nas máquinas vale só o texto do mesmo jogo do golpe ensinado.
  const machineVersion = findLatest(data.machines)?.version_group.name
  const description = machineVersion
    ? getLatestDescription(data.flavor_text_entries, machineVersion)
    : (getLatestDescription(data.flavor_text_entries) ?? effect?.short_effect ?? null)
  const price = findLatest(data.prices.filter(({ currency }) => currency.name === 'poke-dollar'))

  return {
    id: data.id,
    slug: data.name,
    name: getEnglishName(data.names, data.name.replaceAll('-', ' ')),
    imageUrl: data.sprites.default,
    category: data.category.name,
    pocket,
    description,
    effect: machineVersion ? null : (effect?.effect.replace(/\s+/g, ' ').trim() ?? null),
    attributes: data.attributes.map(({ name }) => name),
    price: price
      ? {
          purchase: price.purchase_price,
          sell: price.sell_price,
          versionGroup: formatSlug(price.version_group.name),
        }
      : null,
    flingPower: data.fling_power,
    heldBy: data.held_by_pokemon.map(({ pokemon, version_details }) => {
      const id = getResourceId(pokemon)
      return {
        id,
        name: pokemon.name.replaceAll('-', ' '),
        imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
        rarity: version_details.at(-1)?.rarity ?? 0,
      }
    }),
    machineMove,
  }
}

export type ItemNeighbor = { id: number; name: string }

/** Item anterior e próximo na lista de itens, para navegar entre as páginas. */
export async function fetchItemNeighbors(id: number) {
  const { previous, next } = await fetchResourceNeighbors('/item', id)
  const toNeighbor = (resource: NamedApiResource | null): ItemNeighbor | null =>
    resource && { id: getResourceId(resource), name: formatSlug(resource.name) }

  return { previous: toNeighbor(previous), next: toNeighbor(next) }
}

/** Primeiros itens encontrados pelo nome (para escolher o item de um Pokémon do time). */
export async function searchItems(term: string, limit = 8) {
  const matches = await searchResources('/item', term)
  return Promise.all(matches.slice(0, limit).map((item) => fetchItem(getResourceId(item))))
}
