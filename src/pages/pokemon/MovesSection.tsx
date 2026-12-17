import { useState } from 'react'
import { Swords } from 'lucide-react'
import { tv } from 'tailwind-variants'
import { DetailSection } from '@/components/components/DetailSection'
import { infoCard } from '@/components/components/detailStyles'
import { PokemonMovesModal } from '@/components/modals/PokemonMovesModal'
import { Button } from '@/components/ui/button'

const movesSection = tv({
  slots: {
    // No mobile o botão desce para baixo do texto.
    card: 'flex-wrap sm:flex-nowrap',
    text: 'min-w-0 flex-1 text-sm text-muted-foreground',
    button: 'h-9 w-full rounded-full px-4 sm:w-auto',
  },
})

const styles = movesSection()
const info = infoCard()

/** Texto e botão: os movimentos só são buscados na API quando o modal abre. */
export function MovesSection({ pokemonId, pokemonName }: { pokemonId: number; pokemonName: string }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <DetailSection title="Moves">
      <div className={info.card({ className: styles.card() })}>
        <span className={info.icon()} aria-hidden>
          <Swords />
        </span>
        <p className={styles.text()}>
          See every move this Pokémon can learn, grouped by method: level up,
          TM, egg and tutor.
        </p>
        <Button className={styles.button()} onClick={() => setIsOpen(true)}>
          View moves
        </Button>
      </div>

      <PokemonMovesModal
        open={isOpen}
        onOpenChange={setIsOpen}
        pokemonId={pokemonId}
        pokemonName={pokemonName}
      />
    </DetailSection>
  )
}
