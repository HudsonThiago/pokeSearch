import { fetchResourceIndex, formatSlug, getResourceId, pokeApi, type NamedApiResource } from './api'

type EvolutionDetailResponse = {
  trigger: NamedApiResource
  is_default?: boolean
  /** Forma que evolui (ex.: meowth-galar). Sem ela, a forma padrão da espécie. */
  required_pokemon_form?: NamedApiResource | null
  /** Forma que resulta (ex.: raichu-alola). Sem ela, a forma padrão da espécie. */
  evolved_pokemon_form?: NamedApiResource | null
  min_level: number | null
  item: NamedApiResource | null
  held_item: NamedApiResource | null
  min_happiness: number | null
  min_affection: number | null
  min_beauty: number | null
  time_of_day: string
  /** 1 = fêmea, 2 = macho. */
  gender: number | null
  known_move: NamedApiResource | null
  known_move_type: NamedApiResource | null
  location: NamedApiResource | null
  needs_overworld_rain: boolean
  party_species: NamedApiResource | null
  party_type: NamedApiResource | null
  /** 1 = Ataque maior que Defesa, 0 = iguais, -1 = Defesa maior. */
  relative_physical_stats: number | null
  trade_species: NamedApiResource | null
  turn_upside_down: boolean
  used_move?: NamedApiResource | null
  min_move_count?: number | null
  min_steps?: number | null
  min_damage_taken?: number | null
}

type ChainLinkResponse = {
  species: NamedApiResource
  evolution_details: EvolutionDetailResponse[]
  evolves_to: ChainLinkResponse[]
}

type EvolutionChainResponse = {
  chain: ChainLinkResponse
}

/** O que é preciso para evoluir (nomes de itens e golpes em inglês, como na PokéAPI). */
export type EvolutionCondition = {
  trigger: string
  minLevel: number | null
  /** Slug do item usado (ex.: "water-stone"), para a imagem; o nome vem formatado em `item`. */
  itemSlug: string | null
  item: string | null
  heldItemSlug: string | null
  heldItem: string | null
  minHappiness: number | null
  minAffection: number | null
  minBeauty: number | null
  timeOfDay: string | null
  gender: 'female' | 'male' | null
  knownMove: string | null
  knownMoveType: string | null
  location: string | null
  needsRain: boolean
  partySpecies: string | null
  partyType: string | null
  relativePhysicalStats: number | null
  tradeSpecies: string | null
  turnUpsideDown: boolean
  usedMove: string | null
  minMoveCount: number | null
  minSteps: number | null
  minDamageTaken: number | null
}

export type EvolutionMember = {
  /** Id do Pokémon (formas alternativas têm ids acima de 10000), para o link e a imagem. */
  id: number
  /** Número na Pokédex nacional. */
  speciesId: number
  name: string
  imageUrl: string
  /** Como chega nesta forma a partir da anterior. Vazio no primeiro estágio. */
  condition: EvolutionCondition | null
}

/** Um Pokémon da cadeia e as evoluções dele (mais de uma é ramificação, ex.: Eevee). */
export type EvolutionNode = EvolutionMember & {
  evolvesTo: EvolutionNode[]
}

/** O Pokémon aberto: a linha evolutiva segue a forma dele (ex.: Meowth de Galar). */
export type EvolutionCurrent = {
  id: number
  name: string
  speciesId: number
}

function getIdFromUrl(url: string) {
  return Number(url.split('/').filter(Boolean).pop())
}

function formatOptionalSlug(slug: string | undefined) {
  return slug ? formatSlug(slug) : null
}

function toCondition(details: EvolutionDetailResponse[]): EvolutionCondition | null {
  // Os jogos mudaram as condições com o tempo: usa a atual (is_default) ou a mais recente.
  const detail = details.find(({ is_default }) => is_default) ?? details.at(-1)
  if (!detail) return null

  return {
    trigger: detail.trigger.name,
    minLevel: detail.min_level,
    itemSlug: detail.item?.name ?? null,
    item: formatOptionalSlug(detail.item?.name),
    heldItemSlug: detail.held_item?.name ?? null,
    heldItem: formatOptionalSlug(detail.held_item?.name),
    minHappiness: detail.min_happiness,
    minAffection: detail.min_affection,
    minBeauty: detail.min_beauty,
    timeOfDay: detail.time_of_day || null,
    gender: detail.gender === 1 ? 'female' : detail.gender === 2 ? 'male' : null,
    knownMove: formatOptionalSlug(detail.known_move?.name),
    knownMoveType: detail.known_move_type?.name ?? null,
    location: formatOptionalSlug(detail.location?.name),
    needsRain: detail.needs_overworld_rain,
    partySpecies: formatOptionalSlug(detail.party_species?.name),
    partyType: detail.party_type?.name ?? null,
    relativePhysicalStats: detail.relative_physical_stats,
    tradeSpecies: formatOptionalSlug(detail.trade_species?.name),
    turnUpsideDown: detail.turn_upside_down,
    usedMove: formatOptionalSlug(detail.used_move?.name),
    minMoveCount: detail.min_move_count ?? null,
    minSteps: detail.min_steps ?? null,
    minDamageTaken: detail.min_damage_taken ?? null,
  }
}

/** Uma transição entre formas: de uma forma da espécie anterior para uma forma desta. */
type FormEdge = {
  link: ChainLinkResponse
  /** Sufixo da forma resultante ("" é a forma padrão, "alola" a de Alola etc.). */
  formKey: string
  details: EvolutionDetailResponse[]
}

/**
 * Sufixo da forma em relação ao nome da espécie: "meowth-galar" → "galar", "meowth" → "".
 * Formas que não seguem o padrão contam como a padrão.
 */
function getFormKey(formName: string | undefined, speciesName: string) {
  if (!formName || formName === speciesName) return ''
  return formName.startsWith(`${speciesName}-`) ? formName.slice(speciesName.length + 1) : ''
}

const nodeKey = (speciesName: string, formKey: string) => `${speciesName}|${formKey}`

/**
 * Transições de cada forma da cadeia. Cada condição evolutiva diz qual forma evolui e qual
 * resulta (ex.: Meowth de Galar → Perrserker, Pikachu → Raichu de Alola).
 */
function collectFormEdges(link: ChainLinkResponse, edges = new Map<string, FormEdge[]>()) {
  for (const child of link.evolves_to) {
    for (const detail of child.evolution_details) {
      const from = nodeKey(link.species.name, getFormKey(detail.required_pokemon_form?.name, link.species.name))
      const formKey = getFormKey(detail.evolved_pokemon_form?.name, child.species.name)
      const fromEdges = edges.get(from) ?? []
      const edge = fromEdges.find((existing) => existing.link === child && existing.formKey === formKey)

      if (edge) edge.details.push(detail)
      else fromEdges.push({ link: child, formKey, details: [detail] })
      edges.set(from, fromEdges)
    }
    collectFormEdges(child, edges)
  }
  return edges
}

/** O quanto uma forma combina com a linha: a mesma, parecida (galar × galar-standard) ou a padrão. */
function scoreFormKey(formKey: string, lineKey: string) {
  if (formKey === lineKey) return 3
  if (formKey && lineKey && (lineKey.startsWith(`${formKey}-`) || formKey.startsWith(`${lineKey}-`))) return 2
  return formKey === '' ? 1 : 0
}

function findSpeciesName(link: ChainLinkResponse, speciesId: number): string | undefined {
  if (getIdFromUrl(link.species.url) === speciesId) return link.species.name
  for (const child of link.evolves_to) {
    const name = findSpeciesName(child, speciesId)
    if (name) return name
  }
}

const ARTWORK_URL =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork'

/**
 * Cadeia de evolução como árvore, a partir do primeiro estágio, seguindo a forma do Pokémon
 * aberto: uma variação regional mostra a própria linha (Meowth de Galar → Perrserker) e uma
 * forma sem linha própria (ex.: Mega) aparece no lugar da espécie dela.
 */
export async function fetchEvolutionChain(url: string, current: EvolutionCurrent): Promise<EvolutionNode> {
  const [{ data }, pokemonIndex] = await Promise.all([
    pokeApi.get<EvolutionChainResponse>(url),
    // Para achar o id de cada forma pelo nome; sem ele, cada espécie aparece na forma padrão.
    fetchResourceIndex('/pokemon').catch(() => []),
  ])
  const pokemonIds = new Map(pokemonIndex.map((resource) => [resource.name, getResourceId(resource)]))
  const edges = collectFormEdges(data.chain)

  const currentSpecies = findSpeciesName(data.chain, current.speciesId)
  const lineKey = currentSpecies ? getFormKey(current.name, currentSpecies) : ''

  function toNode(link: ChainLinkResponse, formKey: string, details: EvolutionDetailResponse[]): EvolutionNode {
    const speciesId = getIdFromUrl(link.species.url)
    const formName = formKey ? `${link.species.name}-${formKey}` : link.species.name
    const isCurrentSpecies = speciesId === current.speciesId
    const id = isCurrentSpecies ? current.id : (pokemonIds.get(formName) ?? speciesId)

    // Para cada evolução (espécie), a transição que mais combina com a linha.
    const children = new Map<ChainLinkResponse, FormEdge>()
    for (const edge of edges.get(nodeKey(link.species.name, formKey)) ?? []) {
      const chosen = children.get(edge.link)
      if (!chosen || scoreFormKey(edge.formKey, lineKey) > scoreFormKey(chosen.formKey, lineKey)) {
        children.set(edge.link, edge)
      }
    }

    return {
      id,
      speciesId,
      name: isCurrentSpecies ? current.name : formName,
      imageUrl: `${ARTWORK_URL}/${id}.png`,
      condition: toCondition(details),
      // Na ordem da cadeia.
      evolvesTo: link.evolves_to.flatMap((child) => {
        const edge = children.get(child)
        return edge ? [toNode(child, edge.formKey, edge.details)] : []
      }),
    }
  }

  // Começa na forma da linha se a primeira espécie tiver essa forma evoluindo; senão, na padrão.
  const rootName = data.chain.species.name
  const rootKey = [...edges.keys()]
    .filter((key) => key.startsWith(`${rootName}|`))
    .map((key) => key.slice(rootName.length + 1))
    .reduce((best, key) => (scoreFormKey(key, lineKey) > scoreFormKey(best, lineKey) ? key : best), '')

  return toNode(data.chain, rootKey, [])
}
