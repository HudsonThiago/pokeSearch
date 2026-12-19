import type { PokemonFilters } from '@/lib/pokemonFilters'
import { fetchResourcesPage, formatSlug, searchResources, type FetchListParams, type NamedApiResource } from './api'
import { createCachedLoader, fetchCsv, groupBy } from './csv'
import { fetchPokemon } from './pokemon'

type PokemonIndexEntry = {
  id: number
  name: string
  /** Forma padrão da espécie; as demais são variações (megas, formas regionais...). */
  isDefault: boolean
  generation: string
  isBaby: boolean
  isLegendary: boolean
  isMythical: boolean
  types: string[]
  eggGroups: string[]
  /** Status em que o Pokémon dá EVs ao ser derrotado. */
  evs: string[]
  /** Habilidades que o Pokémon pode ter, incluindo a oculta. */
  abilities: string[]
}

async function buildPokemonIndex(): Promise<PokemonIndexEntry[]> {
  const [
    pokemon,
    species,
    pokemonTypes,
    types,
    pokemonEggGroups,
    eggGroups,
    pokemonStats,
    stats,
    pokemonAbilities,
    abilities,
  ] = await Promise.all(
    [
      'pokemon',
      'pokemon_species',
      'pokemon_types',
      'types',
      'pokemon_egg_groups',
      'egg_groups',
      'pokemon_stats',
      'stats',
      'pokemon_abilities',
      'abilities',
    ].map(fetchCsv),
  )

  const typeNames = new Map(types.map(({ id, identifier }) => [id, identifier]))
  const eggGroupNames = new Map(eggGroups.map(({ id, identifier }) => [id, identifier]))
  const statNames = new Map(stats.map(({ id, identifier }) => [id, identifier]))
  const abilityNames = new Map(abilities.map(({ id, identifier }) => [id, identifier]))
  const speciesById = new Map(species.map((row) => [row.id, row]))

  const typesByPokemon = groupBy(
    [...pokemonTypes].sort((a, b) => Number(a.slot) - Number(b.slot)),
    'pokemon_id',
    ({ type_id }) => typeNames.get(type_id),
  )
  const eggGroupsBySpecies = groupBy(pokemonEggGroups, 'species_id', ({ egg_group_id }) =>
    eggGroupNames.get(egg_group_id),
  )
  const evsByPokemon = groupBy(pokemonStats, 'pokemon_id', ({ stat_id, effort }) =>
    Number(effort) > 0 ? statNames.get(stat_id) : undefined,
  )
  const abilitiesByPokemon = groupBy(pokemonAbilities, 'pokemon_id', ({ ability_id }) =>
    abilityNames.get(ability_id),
  )

  return pokemon.map((row) => {
    const speciesRow = speciesById.get(row.species_id)

    return {
      id: Number(row.id),
      name: row.identifier,
      isDefault: row.is_default === '1',
      generation: speciesRow?.generation_id ?? '',
      isBaby: speciesRow?.is_baby === '1',
      isLegendary: speciesRow?.is_legendary === '1',
      isMythical: speciesRow?.is_mythical === '1',
      types: typesByPokemon.get(row.id) ?? [],
      eggGroups: eggGroupsBySpecies.get(row.species_id) ?? [],
      evs: evsByPokemon.get(row.id) ?? [],
      abilities: abilitiesByPokemon.get(row.id) ?? [],
    }
  })
}

/** Atributos de todos os Pokémon (e formas), para filtrar. */
const fetchPokemonIndex = createCachedLoader(buildPokemonIndex)

const formMatchers: Record<NonNullable<PokemonFilters['form']>, (pokemon: PokemonIndexEntry) => boolean> = {
  gmax: ({ name }) => name.endsWith('-gmax'),
  mega: ({ name }) => /-mega(-|$)/.test(name),
  baby: ({ isBaby }) => isBaby,
  // Os Pokémon Totem (ex.: raticate-totem-alola) e o Pikachu de boné (pikachu-alola-cap)
  // não são formas de Alola.
  alola: ({ name }) => name.includes('-alola') && !name.includes('-totem') && !name.endsWith('-cap'),
  galar: ({ name }) => name.includes('-galar'),
  hisui: ({ name }) => name.includes('-hisui'),
  mythical: ({ isMythical }) => isMythical,
  legendary: ({ isLegendary }) => isLegendary,
}

/** Formas que são variações: só com uma delas selecionada as variações aparecem. */
const variationForms = new Set<PokemonFilters['form']>(['gmax', 'mega', 'alola', 'galar', 'hisui'])

function matchesFilters(pokemon: PokemonIndexEntry, filters: PokemonFilters) {
  if (!pokemon.isDefault && !variationForms.has(filters.form)) return false
  if (filters.generations.length && !filters.generations.includes(pokemon.generation)) return false
  if (filters.form && !formMatchers[filters.form](pokemon)) return false

  if (filters.types.length) {
    const hasType = (type: string) => pokemon.types.includes(type)
    const matches =
      filters.typeMode === 'all' ? filters.types.every(hasType) : filters.types.some(hasType)
    if (!matches) return false
  }

  if (filters.eggGroups.length && !filters.eggGroups.some((group) => pokemon.eggGroups.includes(group))) {
    return false
  }

  if (filters.evs.length && !filters.evs.some((stat) => pokemon.evs.includes(stat))) return false
  if (filters.ability && !pokemon.abilities.includes(filters.ability)) return false

  return true
}

export type AbilityOption = {
  /** Slug da habilidade (ex.: "levitate"). */
  value: string
  /** Nome em inglês (a PokéAPI não tem português). */
  label: string
}

/** Id do inglês na tabela de idiomas da PokéAPI. */
const ENGLISH_LANGUAGE_ID = '9'

async function buildAbilityOptions(): Promise<AbilityOption[]> {
  const [abilities, abilityNames, pokemonAbilities] = await Promise.all(
    ['abilities', 'ability_names', 'pokemon_abilities'].map(fetchCsv),
  )

  const englishNames = new Map(
    abilityNames
      .filter(({ local_language_id }) => local_language_id === ENGLISH_LANGUAGE_ID)
      .map(({ ability_id, name }) => [ability_id, name]),
  )
  // Só as habilidades que algum Pokémon tem (as de spin-offs não têm nenhum).
  const usedAbilities = new Set(pokemonAbilities.map(({ ability_id }) => ability_id))

  return abilities
    .filter(({ id }) => usedAbilities.has(id))
    .map(({ id, identifier }) => ({
      value: identifier,
      label: englishNames.get(id) ?? formatSlug(identifier),
    }))
    .sort((a, b) => a.label.localeCompare(b.label))
}

/** Habilidades para o filtro da Pokédex, em ordem alfabética. */
export const fetchAbilityOptions = createCachedLoader(buildAbilityOptions)

function toResource({ id, name }: PokemonIndexEntry): NamedApiResource {
  return { name, url: `https://pokeapi.co/api/v2/pokemon/${id}/` }
}

/** Pokémon que passam nos filtros; com nome, na ordem de relevância da busca. */
async function findFilteredPokemon(filters: PokemonFilters) {
  const matching = (await fetchPokemonIndex()).filter((pokemon) => matchesFilters(pokemon, filters))
  if (!filters.name) return matching.map(toResource)

  const names = new Set(matching.map(({ name }) => name))
  return (await searchResources('/pokemon', filters.name)).filter(({ name }) => names.has(name))
}

/** Função de página para usePaginatedList com a Pokédex filtrada. */
export function createFilteredPokemonListFetcher(filters: PokemonFilters) {
  const matches = findFilteredPokemon(filters)
  return async (params: FetchListParams) =>
    fetchResourcesPage(await matches, params, ({ name }) => fetchPokemon(name))
}
