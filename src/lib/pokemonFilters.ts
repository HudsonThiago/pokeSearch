import { eggGroups } from './eggGroups'
import { SEARCH_PARAM } from './search'

/** Parâmetros da URL de cada filtro da Pokédex (ex.: #/?gen=1,2&type=fire&form=mega). */
export const FILTER_PARAMS = {
  generations: 'gen',
  form: 'form',
  types: 'type',
  typeMode: 'typeMode',
  eggGroups: 'egg',
  evs: 'ev',
  ability: 'ability',
} as const

export const generations = [
  { value: '1', label: 'I', region: 'Kanto' },
  { value: '2', label: 'II', region: 'Johto' },
  { value: '3', label: 'III', region: 'Hoenn' },
  { value: '4', label: 'IV', region: 'Sinnoh' },
  { value: '5', label: 'V', region: 'Unova' },
  { value: '6', label: 'VI', region: 'Kalos' },
  { value: '7', label: 'VII', region: 'Alola' },
  { value: '8', label: 'VIII', region: 'Galar' },
  { value: '9', label: 'IX', region: 'Paldea' },
] as const

export const pokemonForms = [
  { value: 'gmax', label: 'Gigantamax' },
  { value: 'mega', label: 'Mega Evolution' },
  { value: 'baby', label: 'Babies' },
  { value: 'alola', label: 'Alolan forms' },
  { value: 'galar', label: 'Galarian forms' },
  { value: 'hisui', label: 'Hisuian forms' },
  { value: 'mythical', label: 'Mythical' },
  { value: 'legendary', label: 'Legendary' },
] as const

export type PokemonForm = (typeof pokemonForms)[number]['value']

/** Tipos que aparecem nos filtros (sem "stellar", "shadow" e "unknown"). */
export const filterTypes = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground',
  'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
] as const

export const evStats = [
  'hp', 'attack', 'defense', 'special-attack', 'special-defense', 'speed',
] as const

/** Um Pokémon tem no máximo dois tipos, então a interseção aceita até dois. */
export const MAX_INTERSECTION_TYPES = 2

/** "any": o Pokémon tem algum dos tipos (união). "all": tem todos (interseção). */
export type TypeMode = 'any' | 'all'

export type PokemonFilters = {
  name: string
  generations: string[]
  form: PokemonForm | null
  types: string[]
  typeMode: TypeMode
  eggGroups: string[]
  evs: string[]
  /** Slug da habilidade (ex.: "levitate"): só os Pokémon que podem tê-la. */
  ability: string | null
}

export const emptyFilters: PokemonFilters = {
  name: '',
  generations: [],
  form: null,
  types: [],
  typeMode: 'any',
  eggGroups: [],
  evs: [],
  ability: null,
}

function readList(params: URLSearchParams, key: string, allowed: readonly string[]) {
  const values = params.get(key)?.split(',') ?? []
  return allowed.filter((value) => values.includes(value))
}

/** Slugs da PokéAPI: letras minúsculas, números e hífens. */
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

export function readFilters(params: URLSearchParams): PokemonFilters {
  const form = params.get(FILTER_PARAMS.form)
  const typeMode: TypeMode = params.get(FILTER_PARAMS.typeMode) === 'all' ? 'all' : 'any'
  const types = readList(params, FILTER_PARAMS.types, filterTypes)
  const ability = params.get(FILTER_PARAMS.ability)?.trim().toLowerCase() ?? ''

  return {
    name: params.get(SEARCH_PARAM)?.trim() ?? '',
    generations: readList(params, FILTER_PARAMS.generations, generations.map(({ value }) => value)),
    form: pokemonForms.find(({ value }) => value === form)?.value ?? null,
    types: typeMode === 'all' ? types.slice(0, MAX_INTERSECTION_TYPES) : types,
    typeMode,
    eggGroups: readList(params, FILTER_PARAMS.eggGroups, eggGroups.map(({ name }) => name)),
    evs: readList(params, FILTER_PARAMS.evs, evStats),
    ability: SLUG_PATTERN.test(ability) ? ability : null,
  }
}

/** Query string dos filtros; parâmetros vazios ficam de fora. */
export function writeFilters(filters: PokemonFilters) {
  const params = new URLSearchParams()
  const name = filters.name.trim()

  if (name) params.set(SEARCH_PARAM, name)
  if (filters.generations.length) params.set(FILTER_PARAMS.generations, filters.generations.join(','))
  if (filters.form) params.set(FILTER_PARAMS.form, filters.form)
  if (filters.types.length) params.set(FILTER_PARAMS.types, filters.types.join(','))
  // O modo só importa com mais de um tipo.
  if (filters.types.length > 1 && filters.typeMode === 'all') params.set(FILTER_PARAMS.typeMode, 'all')
  if (filters.eggGroups.length) params.set(FILTER_PARAMS.eggGroups, filters.eggGroups.join(','))
  if (filters.evs.length) params.set(FILTER_PARAMS.evs, filters.evs.join(','))
  if (filters.ability) params.set(FILTER_PARAMS.ability, filters.ability)

  return params
}

/** Quantos filtros (fora o nome) estão ativos. */
export function countActiveFilters(filters: PokemonFilters) {
  return (
    filters.generations.length +
    (filters.form ? 1 : 0) +
    filters.types.length +
    filters.eggGroups.length +
    filters.evs.length +
    (filters.ability ? 1 : 0)
  )
}

export function hasAttributeFilters(filters: PokemonFilters) {
  return countActiveFilters(filters) > 0
}
