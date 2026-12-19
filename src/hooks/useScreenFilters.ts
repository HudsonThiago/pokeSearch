import { useLocation } from 'react-router-dom'
import { countActiveItemFilters } from '@/lib/itemFilters'
import { countActiveMoveFilters } from '@/lib/moveFilters'
import { countActiveFilters } from '@/lib/pokemonFilters'
import { getSearchPath } from '@/lib/search'
import { useItemFilters } from './useItemFilters'
import { useMoveFilters } from './useMoveFilters'
import { usePokemonFilters } from './usePokemonFilters'

/** Listagem que a busca e os filtros da tela atual usam (itens, golpes ou Pokédex). */
export function useSearchPath() {
  return getSearchPath(useLocation().pathname)
}

/** Quantos filtros estão ativos na listagem da tela atual (para o número no botão). */
export function useActiveFilterCount() {
  const searchPath = useSearchPath()
  const pokemonFilters = usePokemonFilters()
  const itemFilters = useItemFilters()
  const moveFilters = useMoveFilters()

  const counts = {
    '/': countActiveFilters(pokemonFilters.filters),
    '/items': countActiveItemFilters(itemFilters.filters),
    '/moves': countActiveMoveFilters(moveFilters.filters),
  }
  return counts[searchPath]
}
