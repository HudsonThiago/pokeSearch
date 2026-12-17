import { itemAttributeNames } from './itemAttributes'
import { itemCategories } from './itemCategories'
import { itemPocketNames } from './itemPockets'
import { SEARCH_PARAM } from './search'

/** Parâmetros da URL de cada filtro de itens (ex.: #/items?pocket=berries&attr=holdable). */
export const ITEM_FILTER_PARAMS = {
  pockets: 'pocket',
  categories: 'category',
  attributes: 'attr',
} as const

export type ItemFilters = {
  name: string
  /** Bolsos da mochila; o item está em qualquer um deles. */
  pockets: string[]
  /** Categorias dos bolsos escolhidos; o item está em qualquer uma delas. */
  categories: string[]
  /** Atributos; o item tem todos eles. */
  attributes: string[]
}

export const emptyItemFilters: ItemFilters = {
  name: '',
  pockets: [],
  categories: [],
  attributes: [],
}

/** Categorias dos bolsos escolhidos (sem bolso, nenhuma). */
export function getCategoriesOfPockets(pockets: readonly string[]) {
  return itemCategories.filter(({ pocket }) => pockets.includes(pocket))
}

function readList(params: URLSearchParams, key: string, allowed: readonly string[]) {
  const values = params.get(key)?.split(',') ?? []
  return allowed.filter((value) => values.includes(value))
}

export function readItemFilters(params: URLSearchParams): ItemFilters {
  const pockets = readList(params, ITEM_FILTER_PARAMS.pockets, itemPocketNames)

  return {
    name: params.get(SEARCH_PARAM)?.trim() ?? '',
    pockets,
    // Categoria só vale junto com o bolso dela.
    categories: readList(
      params,
      ITEM_FILTER_PARAMS.categories,
      getCategoriesOfPockets(pockets).map(({ name }) => name),
    ),
    attributes: readList(params, ITEM_FILTER_PARAMS.attributes, itemAttributeNames),
  }
}

/** Query string dos filtros; parâmetros vazios ficam de fora. */
export function writeItemFilters(filters: ItemFilters) {
  const params = new URLSearchParams()
  const name = filters.name.trim()

  if (name) params.set(SEARCH_PARAM, name)
  if (filters.pockets.length) params.set(ITEM_FILTER_PARAMS.pockets, filters.pockets.join(','))
  if (filters.categories.length) {
    params.set(ITEM_FILTER_PARAMS.categories, filters.categories.join(','))
  }
  if (filters.attributes.length) {
    params.set(ITEM_FILTER_PARAMS.attributes, filters.attributes.join(','))
  }

  return params
}

/** Quantos filtros (fora o nome) estão ativos. */
export function countActiveItemFilters(filters: ItemFilters) {
  return filters.pockets.length + filters.categories.length + filters.attributes.length
}
