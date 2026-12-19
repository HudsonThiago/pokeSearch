import { useState } from 'react'
import { InfiniteGrid } from '@/components/components/InfiniteGrid'
import { PageContainer } from '@/components/components/PageContainer'
import { PokemonCard } from '@/components/components/PokemonCard'
import { usePaginatedList } from '@/hooks/usePaginatedList'
import { usePokemonFilters } from '@/hooks/usePokemonFilters'
import { hasAttributeFilters, writeFilters, type PokemonFilters } from '@/lib/pokemonFilters'
import { createPokemonListFetcher } from '@/services/pokemon'
import { createFilteredPokemonListFetcher } from '@/services/pokemonFilters'

function PokemonGrid({ filters }: { filters: PokemonFilters }) {
  const isFiltered = hasAttributeFilters(filters)
  // A grade é recriada (key) a cada mudança de filtro, então a busca é montada uma vez só.
  const [fetchPage] = useState(() =>
    isFiltered ? createFilteredPokemonListFetcher(filters) : createPokemonListFetcher(filters.name),
  )
  const list = usePaginatedList(fetchPage)
  const hasCriteria = isFiltered || Boolean(filters.name)

  return (
    <InfiniteGrid
      list={list}
      getKey={(pokemon) => pokemon.id}
      renderItem={(pokemon) => <PokemonCard pokemon={pokemon} />}
      labels={{
        list: 'Pokémon list',
        plural: 'Pokémon',
        error: 'Could not load the Pokémon.',
        end: hasCriteria ? 'Those are all the Pokémon found.' : 'You reached the end of the Pokédex.',
        empty: filters.name
          ? `No Pokémon found for "${filters.name}" with these filters.`
          : 'No Pokémon found with these filters.',
      }}
    />
  )
}

function getDescription(filters: PokemonFilters) {
  if (hasAttributeFilters(filters)) {
    return filters.name
      ? `Search results for "${filters.name}" with the applied filters.`
      : 'Pokémon matching the applied filters.'
  }
  return filters.name
    ? `Search results for "${filters.name}".`
    : 'Explore every Pokémon and get to know each one.'
}

export function DashboardPage() {
  // Da URL ou, se ela não tiver filtros, os salvos no navegador.
  const { filters } = usePokemonFilters()

  return (
    <PageContainer title="Pokédex" description={getDescription(filters)}>
      {/* A key recria a listagem do zero a cada busca ou filtro. */}
      <PokemonGrid key={writeFilters(filters).toString()} filters={filters} />
    </PageContainer>
  )
}
