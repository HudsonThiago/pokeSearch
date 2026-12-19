import { damageClasses } from './damageClasses'
import { filterTypes, generations } from './pokemonFilters'
import { SEARCH_PARAM } from './search'

/** Parâmetros da URL de cada filtro de golpes (ex.: #/moves?type=fire&category=special). */
export const MOVE_FILTER_PARAMS = {
  types: 'type',
  categories: 'category',
  generations: 'gen',
  machines: 'machine',
  powers: 'power',
  priorities: 'priority',
} as const

/** "none": golpes que nunca foram ensinados por TM, HM ou TR. */
export const moveMachineKinds = [
  { value: 'tm', label: 'TM' },
  { value: 'hm', label: 'HM' },
  { value: 'tr', label: 'TR' },
  { value: 'none', label: 'No machine' },
] as const

/** Faixas de poder, com os dois limites incluídos. */
export const movePowerRanges = [
  { value: 'none', label: 'No fixed power' },
  { value: '1-50', label: 'Up to 50', min: 1, max: 50 },
  { value: '51-80', label: '51 to 80', min: 51, max: 80 },
  { value: '81-100', label: '81 to 100', min: 81, max: 100 },
  { value: '101-max', label: 'Over 100', min: 101, max: Infinity },
] as const

export const movePriorities = [
  { value: 'high', label: 'Moves first' },
  { value: 'normal', label: 'Normal' },
  { value: 'low', label: 'Moves last' },
] as const

export type MoveFilters = {
  name: string
  // Em cada lista, o golpe combina com qualquer uma das opções escolhidas.
  types: string[]
  /** physical, special ou status. */
  categories: string[]
  /** Gerações em que o golpe apareceu pela primeira vez. */
  generations: string[]
  machines: string[]
  powers: string[]
  priorities: string[]
}

export const emptyMoveFilters: MoveFilters = {
  name: '',
  types: [],
  categories: [],
  generations: [],
  machines: [],
  powers: [],
  priorities: [],
}

type ListFilter = keyof typeof MOVE_FILTER_PARAMS

const getValues = (options: readonly { value: string }[]) => options.map(({ value }) => value)

/** Valores aceitos em cada filtro; os outros, vindos da URL, são ignorados. */
const allowedValues: Record<ListFilter, readonly string[]> = {
  types: filterTypes,
  categories: Object.keys(damageClasses),
  generations: getValues(generations),
  machines: getValues(moveMachineKinds),
  powers: getValues(movePowerRanges),
  priorities: getValues(movePriorities),
}

const listFilters = Object.keys(MOVE_FILTER_PARAMS) as ListFilter[]

export function readMoveFilters(params: URLSearchParams): MoveFilters {
  const filters = { ...emptyMoveFilters, name: params.get(SEARCH_PARAM)?.trim() ?? '' }

  for (const key of listFilters) {
    const values = params.get(MOVE_FILTER_PARAMS[key])?.split(',') ?? []
    filters[key] = allowedValues[key].filter((value) => values.includes(value))
  }

  return filters
}

/** Query string dos filtros; parâmetros vazios ficam de fora. */
export function writeMoveFilters(filters: MoveFilters) {
  const params = new URLSearchParams()
  const name = filters.name.trim()

  if (name) params.set(SEARCH_PARAM, name)
  for (const key of listFilters) {
    if (filters[key].length) params.set(MOVE_FILTER_PARAMS[key], filters[key].join(','))
  }

  return params
}

/** Quantos filtros (fora o nome) estão ativos. */
export function countActiveMoveFilters(filters: MoveFilters) {
  return listFilters.reduce((count, key) => count + filters[key].length, 0)
}
