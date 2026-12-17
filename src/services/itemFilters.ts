import type { ItemFilters } from '@/lib/itemFilters'
import {
  fetchResourcesPage,
  getResourceId,
  searchResources,
  type FetchListParams,
  type NamedApiResource,
} from './api'
import { createCachedLoader, fetchCsv, groupBy } from './csv'
import { fetchItem } from './items'

type ItemIndexEntry = {
  id: number
  name: string
  pocket: string
  category: string
  attributes: string[]
}

async function buildItemIndex(): Promise<ItemIndexEntry[]> {
  const [items, categories, pockets, flagMap, flags] = await Promise.all(
    ['items', 'item_categories', 'item_pockets', 'item_flag_map', 'item_flags'].map(fetchCsv),
  )

  const pocketNames = new Map(pockets.map(({ id, identifier }) => [id, identifier]))
  const categoriesById = new Map(
    categories.map(({ id, identifier, pocket_id }) => [
      id,
      { name: identifier, pocket: pocketNames.get(pocket_id) ?? '' },
    ]),
  )
  const flagNames = new Map(flags.map(({ id, identifier }) => [id, identifier]))
  const attributesByItem = groupBy(flagMap, 'item_id', ({ item_flag_id }) =>
    flagNames.get(item_flag_id),
  )

  return items.map((row) => {
    const category = categoriesById.get(row.category_id)

    return {
      id: Number(row.id),
      name: row.identifier,
      pocket: category?.pocket ?? '',
      category: category?.name ?? '',
      attributes: attributesByItem.get(row.id) ?? [],
    }
  })
}

/** Bolso, categoria e atributos de todos os itens, para filtrar. */
const fetchItemIndex = createCachedLoader(buildItemIndex)

function matchesFilters(item: ItemIndexEntry, filters: ItemFilters) {
  if (filters.pockets.length && !filters.pockets.includes(item.pocket)) return false
  if (filters.categories.length && !filters.categories.includes(item.category)) return false
  return filters.attributes.every((attribute) => item.attributes.includes(attribute))
}

function toResource({ id, name }: ItemIndexEntry): NamedApiResource {
  return { name, url: `https://pokeapi.co/api/v2/item/${id}/` }
}

/** Itens que passam nos filtros; com nome, na ordem de relevância da busca. */
async function findFilteredItems(filters: ItemFilters) {
  const matching = (await fetchItemIndex()).filter((item) => matchesFilters(item, filters))
  if (!filters.name) return matching.map(toResource)

  const ids = new Set(matching.map(({ id }) => id))
  return (await searchResources('/item', filters.name)).filter((item) => ids.has(getResourceId(item)))
}

/** Função de página para usePaginatedList com os itens filtrados. */
export function createFilteredItemListFetcher(filters: ItemFilters) {
  const matches = findFilteredItems(filters)
  return async (params: FetchListParams) =>
    // Pelo id: alguns itens têm o mesmo nome (ex.: roseli-berry é o 723 e o 2279).
    fetchResourcesPage(await matches, params, (item) => fetchItem(getResourceId(item)))
}
