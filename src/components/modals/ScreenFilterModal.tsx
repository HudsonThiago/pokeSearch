import { useItemFilters } from '@/hooks/useItemFilters'
import { usePokemonFilters } from '@/hooks/usePokemonFilters'
import { useIsItemsArea } from '@/hooks/useScreenFilters'
import { ItemFilterModal } from './ItemFilterModal'
import { PokemonFilterModal } from './PokemonFilterModal'

type ScreenFilterModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Filtros da tela atual: os de itens na área de itens e os da Pokédex no resto.
 * Usado pelo botão de filtros do header (desktop) e pela busca do footer (mobile).
 */
export function ScreenFilterModal({ open, onOpenChange }: ScreenFilterModalProps) {
  const isItemsArea = useIsItemsArea()
  const pokemonFilters = usePokemonFilters()
  const itemFilters = useItemFilters()

  if (isItemsArea) {
    return (
      <ItemFilterModal
        open={open}
        onOpenChange={onOpenChange}
        filters={itemFilters.filters}
        onApply={itemFilters.applyFilters}
      />
    )
  }

  return (
    <PokemonFilterModal
      open={open}
      onOpenChange={onOpenChange}
      filters={pokemonFilters.filters}
      onApply={pokemonFilters.applyFilters}
    />
  )
}
