import { useState, type CSSProperties } from 'react'
import { tv } from 'tailwind-variants'
import { MoveLearnersModal } from '@/components/modals/MoveLearnersModal'
import { Button } from '@/components/ui/button'
import { formatMoveStat } from '@/lib/moveMethods'
import { generations } from '@/lib/pokemonFilters'
import { getTypeColor } from '@/lib/pokemonTypes'
import type { MoveListItem } from '@/services/moveList'
import { mobileCardHalftone, mobileCardShape, mobileHalftoneStyle } from './mobileCardStyles'
import { MoveCategoryBadge } from './MoveCategoryBadge'
import { TypeBadge } from './TypeBadge'

const moveCard = tv({
  slots: {
    // Mesmo paralelogramo do card mobile de Pokémon, mais alto. A margem lateral compensa o
    // quanto as pontas inclinadas passam da caixa: 230px × tan(6°) ÷ 2 ≈ 12px de cada lado.
    root: 'relative mx-3 min-w-0',
    shape: mobileCardShape,
    halftone: mobileCardHalftone,
    // Camada com a mesma inclinação do card: cada linha acompanha as bordas inclinadas. As
    // linhas desfazem o skew, para o conteúdo ficar reto.
    content: 'relative flex h-full flex-col gap-3 px-5 py-4 skew-x-6 [&>*]:-skew-x-6',
    header: 'flex items-start gap-3',
    heading: 'flex min-w-0 flex-1 flex-col gap-2',
    name: 'text-lg leading-tight font-semibold',
    badges: 'flex flex-wrap items-center gap-1',
    category: 'h-5 px-2 text-[11px]',
    generation:
      'inline-flex h-5 items-center rounded-full bg-black/5 px-2 text-[11px] font-semibold text-black/60',
    machine: 'flex w-16 shrink-0 flex-col items-center',
    disc: 'size-14 object-contain drop-shadow-md [image-rendering:pixelated]',
    machineLabel: 'text-xs font-bold whitespace-nowrap text-black/60',
    // Ocupa a sobra: os status e o botão ficam alinhados entre os cards da mesma linha.
    description: 'flex-1 text-sm leading-5 text-muted-foreground',
    stats: 'grid grid-cols-4 gap-1 rounded-xl bg-black/4 py-2 text-center',
    statLabel: 'text-[10px] font-semibold tracking-wide text-muted-foreground uppercase',
    statValue: 'text-sm font-bold',
    button: 'h-9 w-full rounded-full',
    skeleton: 'relative mx-3 h-60',
  },
  variants: {
    // Golpes que nenhuma máquina ensina mostram o disco do tipo apagado.
    hasMachine: { false: { disc: 'opacity-35 grayscale', machineLabel: 'text-black/50' } },
  },
})

const styles = moveCard()

function getGenerationLabel(generation: number) {
  return generations.find(({ value }) => value === String(generation))?.label ?? generation
}

/** Golpe com todas as informações: disco, tipo, categoria, descrição e status. */
export function MoveCard({ move }: { move: MoveListItem }) {
  const [isOpen, setIsOpen] = useState(false)
  const { machine } = move
  const machineStyles = moveCard({ hasMachine: machine !== null })

  const stats = [
    { label: 'Power', value: formatMoveStat(move.power) },
    { label: 'Accuracy', value: formatMoveStat(move.accuracy, '%') },
    { label: 'PP', value: formatMoveStat(move.pp) },
    { label: 'Priority', value: move.priority > 0 ? `+${move.priority}` : String(move.priority) },
  ]

  return (
    <article
      className={styles.root()}
      style={{ '--card-color': getTypeColor(move.type) } as CSSProperties}
    >
      <div className={styles.shape()}>
        <div className={styles.halftone()} style={mobileHalftoneStyle} />
      </div>

      <div className={styles.content()}>
        <div className={styles.header()}>
          <div className={styles.heading()}>
            <h2 className={styles.name()}>{move.label}</h2>
            <div className={styles.badges()}>
              <TypeBadge type={move.type} size="sm" />
              <MoveCategoryBadge damageClass={move.damageClass} className={styles.category()} />
              <span className={styles.generation()}>Gen {getGenerationLabel(move.generation)}</span>
            </div>
          </div>

          <div className={styles.machine()}>
            <img src={move.discUrl} alt="" loading="lazy" className={machineStyles.disc()} />
            <span className={machineStyles.machineLabel()}>{machine?.label ?? 'No TM'}</span>
          </div>
        </div>

        <p className={styles.description()}>{move.description ?? 'No description available.'}</p>

        <dl className={styles.stats()}>
          {stats.map(({ label, value }) => (
            <div key={label}>
              <dt className={styles.statLabel()}>{label}</dt>
              <dd className={styles.statValue()}>{value}</dd>
            </div>
          ))}
        </dl>

        {/* A div recebe o skew no lugar do botão, que já usa transform ao ser pressionado. */}
        <div>
          <Button
            className={styles.button()}
            aria-haspopup="dialog"
            aria-label={`View Pokémon that learn ${move.label}`}
            onClick={() => setIsOpen(true)}
          >
            View Pokémon
          </Button>
        </div>
      </div>

      <MoveLearnersModal
        open={isOpen}
        onOpenChange={setIsOpen}
        moveId={move.id}
        moveName={move.label}
      />
    </article>
  )
}

export function MoveCardSkeleton() {
  return (
    <div className={styles.skeleton()} aria-hidden>
      <div className={styles.shape({ className: 'bg-transparent bg-none' })}>
        <div className="skeleton absolute inset-0" />
      </div>
    </div>
  )
}
