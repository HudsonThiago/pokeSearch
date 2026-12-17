import { useLocation } from 'react-router-dom'
import { countActiveItemFilters } from '@/lib/itemFilters'
import { countActiveFilters } from '@/lib/pokemonFilters'
import { getSearchPath } from '@/lib/search'
import { ITEMS_PATH, useItemFilters } from './useItemFilters'
import { usePokemonFilters } from './usePokemonFilters'

/** A tela atual filtra os itens (área de itens) ou a Pokédex (todas as outras)? */
export function useIsItemsArea() {
  return getSearchPath(useLocation().pathname) === ITEMS_PATH
}

/** Quantos filtros estão ativos na listagem da tela atual (para o número no botão). */
export function useActiveFilterCount() {
  const isItemsArea = useIsItemsArea()
  const pokemonFilters = usePokemonFilters()
  const itemFilters = useItemFilters()
  return isItemsArea ? countActiveItemFilters(itemFilters.filters) : countActiveFilters(pokemonFilters.filters)
}
