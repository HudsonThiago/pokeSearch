import { readFilters, writeFilters, type PokemonFilters } from '@/lib/pokemonFilters'
import { useFilterParams, useNavigateWithFilters } from './useSavedFilters'

export const POKEDEX_PATH = '/'

/**
 * Filtros da Pokédex. Ficam na URL da Pokédex e salvos no navegador, então aparecem
 * (no botão e no modal) em qualquer página. Aplicar abre a Pokédex já filtrada.
 */
export function usePokemonFilters() {
  const filters = readFilters(useFilterParams(POKEDEX_PATH))
  const navigateWithFilters = useNavigateWithFilters()

  function applyFilters(next: PokemonFilters) {
    navigateWithFilters(POKEDEX_PATH, writeFilters(next))
  }

  return { filters, applyFilters }
}
