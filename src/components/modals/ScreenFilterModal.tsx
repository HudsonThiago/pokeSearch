import { useItemFilters } from '@/hooks/useItemFilters'
import { useMoveFilters } from '@/hooks/useMoveFilters'
import { usePokemonFilters } from '@/hooks/usePokemonFilters'
import { useSearchPath } from '@/hooks/useScreenFilters'
import { ItemFilterModal } from './ItemFilterModal'
import { MoveFilterModal } from './MoveFilterModal'
import { PokemonFilterModal } from './PokemonFilterModal'

type ScreenFilterModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Filtros da tela atual: os de itens na área de itens, os de golpes na lista de golpes e os
 * da Pokédex no resto. Usado pelo botão de filtros do header (desktop) e pela busca do
 * footer (mobile).
 */
export function ScreenFilterModal({ open, onOpenChange }: ScreenFilterModalProps) {
  const searchPath = useSearchPath()
  const pokemonFilters = usePokemonFilters()
  const itemFilters = useItemFilters()
  const moveFilters = useMoveFilters()

  if (searchPath === '/items') {
    return (
      <ItemFilterModal
        open={open}
        onOpenChange={onOpenChange}
        filters={itemFilters.filters}
        onApply={itemFilters.applyFilters}
      />
    )
  }

  if (searchPath === '/moves') {
    return (
      <MoveFilterModal
        open={open}
        onOpenChange={onOpenChange}
        filters={moveFilters.filters}
        onApply={moveFilters.applyFilters}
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
