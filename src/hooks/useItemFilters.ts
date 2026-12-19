import { readItemFilters, writeItemFilters, type ItemFilters } from '@/lib/itemFilters'
import { useFilterParams, useNavigateWithFilters } from './useSavedFilters'

export const ITEMS_PATH = '/items'

/**
 * Filtros da lista de itens. Ficam na URL da página de itens e salvos no navegador.
 * Aplicar abre a lista de itens já filtrada.
 */
export function useItemFilters() {
  const filters = readItemFilters(useFilterParams(ITEMS_PATH))
  const navigateWithFilters = useNavigateWithFilters()

  function applyFilters(next: ItemFilters) {
    navigateWithFilters(ITEMS_PATH, writeItemFilters(next))
  }

  return { filters, applyFilters }
}
