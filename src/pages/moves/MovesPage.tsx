import { useState } from 'react'
import { InfiniteGrid } from '@/components/components/InfiniteGrid'
import { MoveCard, MoveCardSkeleton } from '@/components/components/MoveCard'
import { PageContainer } from '@/components/components/PageContainer'
import { useMoveFilters } from '@/hooks/useMoveFilters'
import { usePaginatedList } from '@/hooks/usePaginatedList'
import { countActiveMoveFilters, writeMoveFilters, type MoveFilters } from '@/lib/moveFilters'
import { createMoveListFetcher } from '@/services/moveList'

function MoveGrid({ filters }: { filters: MoveFilters }) {
  const isFiltered = countActiveMoveFilters(filters) > 0
  // A grade é recriada (key) a cada mudança de filtro, então a busca é montada uma vez só.
  const [fetchPage] = useState(() => createMoveListFetcher(filters))
  const list = usePaginatedList(fetchPage)
  const hasCriteria = isFiltered || Boolean(filters.name)

  return (
    <InfiniteGrid
      list={list}
      getKey={(move) => move.id}
      renderItem={(move) => <MoveCard move={move} />}
      renderSkeleton={() => <MoveCardSkeleton />}
      // Os cards têm texto e status: duas colunas largas em vez das seis da Pokédex.
      gridClassName="sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2"
      labels={{
        list: 'Move list',
        plural: 'moves',
        error: 'Could not load the moves.',
        end: hasCriteria ? 'Those are all the moves found.' : 'You reached the end of the move list.',
        empty: filters.name
          ? `No moves found for "${filters.name}"${isFiltered ? ' with these filters' : ''}.`
          : 'No moves found with these filters.',
      }}
    />
  )
}

function getDescription(filters: MoveFilters) {
  if (countActiveMoveFilters(filters) > 0) {
    return filters.name
      ? `Search results for "${filters.name}" with the applied filters.`
      : 'Moves matching the applied filters.'
  }
  return filters.name
    ? `Search results for "${filters.name}".`
    : 'Every move in the Pokémon world, its stats and the Pokémon that learn it.'
}

export function MovesPage() {
  // Da URL ou, se ela não tiver filtros, os salvos no navegador.
  const { filters } = useMoveFilters()

  return (
    <PageContainer title="Moves" description={getDescription(filters)}>
      {/* A key recria a listagem do zero a cada busca ou filtro. */}
      <MoveGrid key={writeMoveFilters(filters).toString()} filters={filters} />
    </PageContainer>
  )
}
