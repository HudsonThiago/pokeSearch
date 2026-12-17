import { useState } from 'react'
import { InfiniteGrid } from '@/components/components/InfiniteGrid'
import { ItemCard } from '@/components/components/ItemCard'
import { PageContainer } from '@/components/components/PageContainer'
import { useItemFilters } from '@/hooks/useItemFilters'
import { usePaginatedList } from '@/hooks/usePaginatedList'
import { countActiveItemFilters, writeItemFilters, type ItemFilters } from '@/lib/itemFilters'
import { createFilteredItemListFetcher } from '@/services/itemFilters'
import { createItemListFetcher } from '@/services/items'

function ItemGrid({ filters }: { filters: ItemFilters }) {
  const isFiltered = countActiveItemFilters(filters) > 0
  // A grade é recriada (key) a cada mudança de filtro, então a busca é montada uma vez só.
  const [fetchPage] = useState(() =>
    isFiltered ? createFilteredItemListFetcher(filters) : createItemListFetcher(filters.name),
  )
  const list = usePaginatedList(fetchPage)
  const hasCriteria = isFiltered || Boolean(filters.name)

  return (
    <InfiniteGrid
      list={list}
      getKey={(item) => item.id}
      renderItem={(item) => <ItemCard item={item} />}
      labels={{
        list: 'Item list',
        plural: 'items',
        error: 'Could not load the items.',
        end: hasCriteria ? 'Those are all the items found.' : 'You reached the end of the item list.',
        empty: filters.name
          ? `No items found for "${filters.name}"${isFiltered ? ' with these filters' : ''}.`
          : 'No items found with these filters.',
      }}
    />
  )
}

function getDescription(filters: ItemFilters) {
  if (countActiveItemFilters(filters) > 0) {
    return filters.name
      ? `Search results for "${filters.name}" with the applied filters.`
      : 'Items matching the applied filters.'
  }
  return filters.name
    ? `Search results for "${filters.name}".`
    : 'Poké Balls, medicine, machines and every other item in the Pokémon world.'
}

export function ItemsPage() {
  // Da URL ou, se ela não tiver filtros, os salvos no navegador.
  const { filters } = useItemFilters()

  return (
    <PageContainer title="Items" description={getDescription(filters)}>
      {/* A key recria a listagem do zero a cada busca ou filtro. */}
      <ItemGrid key={writeItemFilters(filters).toString()} filters={filters} />
    </PageContainer>
  )
}
