import { useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import { Popover } from 'radix-ui'
import { tv } from 'tailwind-variants'
import { useKeyedLoader } from '@/hooks/useKeyedLoader'
import { getTypeColor, getTypeIcon, getTypeLabel } from '@/lib/pokemonTypes'
import { formatSlug } from '@/services/api'
import { fetchMove, type MoveSummary } from '@/services/moves'

const moveSelect = tv({
  slots: {
    root: 'relative',
    trigger:
      'group flex h-10 w-full min-w-0 cursor-pointer items-center gap-2 rounded-full border border-black/5 bg-white pr-3 pl-4 text-left text-sm shadow-xs transition outline-none hover:border-black/15 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50',
    placeholder: 'min-w-0 flex-1 truncate text-muted-foreground',
    name: 'min-w-0 flex-1 truncate font-semibold',
    typeIcon: 'size-6 shrink-0 rounded-full',
    typeSkeleton: 'skeleton size-6 shrink-0 rounded-full',
    chevron: 'size-4 shrink-0 text-muted-foreground transition group-data-[state=open]:rotate-180',
    clear:
      'absolute top-1/2 right-9 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition outline-none hover:bg-black/5 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
    content:
      'z-50 flex max-h-(--radix-popover-content-available-height) w-(--radix-popover-trigger-width) min-w-60 flex-col gap-1.5 rounded-2xl border border-black/5 bg-white p-1.5 shadow-lg outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
    searchWrapper: 'relative flex shrink-0 items-center',
    searchIcon: 'pointer-events-none absolute left-3 size-4 text-muted-foreground',
    search:
      'h-9 w-full rounded-full bg-black/5 pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
    // Os itens não podem encolher: sem shrink-0 a coluna flex espreme todos na altura máxima
    // em vez de rolar.
    list: 'scrollbar-custom flex max-h-60 min-h-0 flex-col overflow-y-auto',
    option:
      'shrink-0 cursor-pointer truncate rounded-xl px-3 py-2 text-left text-sm outline-none hover:bg-black/5 focus-visible:bg-black/5',
    empty: 'px-3 py-4 text-center text-sm text-muted-foreground',
  },
  variants: {
    // Golpe escolhido: degradê da esquerda para a direita com a cor do tipo. O bg-origin-border
    // começa o degradê na borda; sem ele o degradê se repete sob a borda translúcida e a ponta
    // esquerda fica com o branco do fim, parecendo cortada.
    selected: {
      true: {
        trigger:
          'border-(--move-color)/30 bg-linear-to-r from-(--move-color)/45 to-white to-75% bg-origin-border pl-2 hover:border-(--move-color)/60',
      },
    },
  },
})

/** Função estável para o useKeyedLoader: sem golpe, não busca nada. */
const loadMove = (name: string) => (name ? fetchMove(name) : Promise.resolve(null))

function SelectedMove({ name, move }: { name: string; move: MoveSummary | null }) {
  const styles = moveSelect()
  const iconUrl = move ? getTypeIcon(move.type) : undefined

  return (
    <>
      {!move && <span className={styles.typeSkeleton()} />}
      {move && iconUrl && (
        <img
          src={iconUrl}
          alt={getTypeLabel(move.type)}
          title={getTypeLabel(move.type)}
          className={styles.typeIcon()}
        />
      )}
      <span className={styles.name()}>{move?.label ?? formatSlug(name)}</span>
    </>
  )
}

type MoveSelectProps = {
  /** Slug do golpe; vazio quando não há golpe. */
  value: string
  /** Golpes que o Pokémon aprende (slugs). */
  moves: string[]
  /** Golpes já escolhidos nos outros campos, que não aparecem na lista. */
  excluded?: string[]
  /** "" quando o usuário limpa o campo. */
  onChange: (move: string) => void
  placeholder: string
  disabled?: boolean
}

/** Campo de golpe: abre uma lista com busca e, escolhido, mostra o tipo do golpe. */
export function MoveSelect({
  value,
  moves,
  excluded = [],
  onChange,
  placeholder,
  disabled,
}: MoveSelectProps) {
  const styles = moveSelect({ selected: Boolean(value) })
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  // Tipo do golpe escolhido, para o ícone e o degradê.
  const move = useKeyedLoader(value, loadMove).data ?? null

  const term = query.trim().toLowerCase().replace(/[\s-]+/g, ' ')
  const options = moves.filter(
    (move) => !excluded.includes(move) && move.replaceAll('-', ' ').includes(term),
  )

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) setQuery('')
  }

  function select(move: string) {
    onChange(move)
    handleOpenChange(false)
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Enter escolhe o primeiro resultado da busca.
    if (event.key === 'Enter' && options[0]) {
      event.preventDefault()
      select(options[0])
    }
  }

  const style = move ? ({ '--move-color': getTypeColor(move.type) } as CSSProperties) : undefined

  return (
    <div className={styles.root()}>
      <Popover.Root open={open} onOpenChange={handleOpenChange}>
        <Popover.Trigger className={styles.trigger()} style={style} disabled={disabled} aria-label={placeholder}>
          {value ? <SelectedMove name={value} move={move} /> : <span className={styles.placeholder()}>{placeholder}</span>}
          {value && <span className="size-6 shrink-0" />}
          <ChevronDown className={styles.chevron()} aria-hidden />
        </Popover.Trigger>

        <Popover.Portal>
          <Popover.Content align="start" sideOffset={6} className={styles.content()}>
            <div className={styles.searchWrapper()}>
              <Search className={styles.searchIcon()} aria-hidden />
              <input
                autoFocus
                type="search"
                className={styles.search()}
                placeholder="Search move"
                aria-label="Search move"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleSearchKeyDown}
              />
            </div>
            <div className={styles.list()} role="listbox" aria-label="Moves">
              {options.length === 0 && <p className={styles.empty()}>No moves found.</p>}
              {options.map((move) => (
                <button
                  key={move}
                  type="button"
                  role="option"
                  aria-selected={move === value}
                  className={styles.option()}
                  onClick={() => select(move)}
                >
                  {formatSlug(move)}
                </button>
              ))}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      {value && !disabled && (
        <button
          type="button"
          className={styles.clear()}
          onClick={() => onChange('')}
          aria-label={`Remove ${formatSlug(value)}`}
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  )
}
