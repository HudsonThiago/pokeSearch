import { readMoveFilters, writeMoveFilters, type MoveFilters } from '@/lib/moveFilters'
import { useFilterParams, useNavigateWithFilters } from './useSavedFilters'

export const MOVES_PATH = '/moves'

/**
 * Filtros da lista de golpes. Ficam na URL da página de golpes e salvos no navegador.
 * Aplicar abre a lista de golpes já filtrada.
 */
export function useMoveFilters() {
  const filters = readMoveFilters(useFilterParams(MOVES_PATH))
  const navigateWithFilters = useNavigateWithFilters()

  function applyFilters(next: MoveFilters) {
    navigateWithFilters(MOVES_PATH, writeMoveFilters(next))
  }

  return { filters, applyFilters }
}
