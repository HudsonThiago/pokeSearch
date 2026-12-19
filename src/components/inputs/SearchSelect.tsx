import { useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { Popover } from 'radix-ui'
import { tv } from 'tailwind-variants'

const searchSelect = tv({
  slots: {
    root: 'relative',
    trigger:
      'group flex h-10 w-full min-w-0 cursor-pointer items-center gap-2 rounded-full border border-black/5 bg-white pr-3 pl-4 text-left text-sm shadow-xs transition outline-none hover:border-black/15 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50',
    placeholder: 'min-w-0 flex-1 truncate text-muted-foreground',
    selected: 'min-w-0 flex-1 truncate font-semibold',
    chevron: 'size-4 shrink-0 text-muted-foreground transition group-data-[state=open]:rotate-180',
    clear:
      'absolute top-1/2 right-9 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition outline-none hover:bg-black/5 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
    content:
      'z-50 flex max-h-(--radix-popover-content-available-height) w-(--radix-popover-trigger-width) min-w-60 flex-col gap-1.5 rounded-2xl border border-black/5 bg-white p-1.5 shadow-lg outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
    searchWrapper: 'relative flex shrink-0 items-center',
    searchIcon: 'pointer-events-none absolute left-3 size-4 text-muted-foreground',
    search:
      'h-9 w-full rounded-full bg-black/5 pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
    // Sem shrink-0 nos itens a coluna flex espreme todos em vez de rolar.
    list: 'scrollbar-custom flex max-h-60 min-h-0 flex-col overflow-y-auto',
    option:
      'relative shrink-0 cursor-pointer truncate rounded-xl py-2 pr-8 pl-3 text-left text-sm outline-none hover:bg-black/5 focus-visible:bg-black/5 aria-selected:font-semibold',
    optionCheck: 'absolute top-1/2 right-3 size-4 -translate-y-1/2',
    empty: 'px-3 py-4 text-center text-sm text-muted-foreground',
  },
})

export type SearchSelectOption = { value: string; label: string }

type SearchSelectProps = {
  /** Valor escolhido; null quando não há escolha. */
  value: string | null
  onChange: (value: string | null) => void
  options: readonly SearchSelectOption[]
  placeholder: string
  searchPlaceholder: string
  emptyMessage?: string
  /** Lista ainda carregando: o campo fica desabilitado. */
  loading?: boolean
  disabled?: boolean
}

/** Só letras e números, sem acento, para a busca ignorar espaços, hífens e acentos. */
function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

/** Select com busca, para listas longas (ex.: habilidades). */
export function SearchSelect({
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyMessage = 'Nothing found.',
  loading = false,
  disabled = false,
}: SearchSelectProps) {
  const styles = searchSelect()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  const term = normalize(query)
  const filtered = term ? options.filter(({ label }) => normalize(label).includes(term)) : options
  const selected = options.find((option) => option.value === value)
  // Enquanto a lista carrega, mostra o valor da URL mesmo assim.
  const selectedLabel = selected?.label ?? value ?? ''
  const isDisabled = disabled || loading

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) setQuery('')
  }

  function select(next: string) {
    onChange(next)
    handleOpenChange(false)
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Enter escolhe o primeiro resultado da busca.
    if (event.key === 'Enter' && filtered[0]) {
      event.preventDefault()
      select(filtered[0].value)
    }
  }

  return (
    <div className={styles.root()}>
      <Popover.Root open={open} onOpenChange={handleOpenChange}>
        <Popover.Trigger className={styles.trigger()} disabled={isDisabled} aria-label={placeholder}>
          {value ? (
            <span className={styles.selected()}>{selectedLabel}</span>
          ) : (
            <span className={styles.placeholder()}>{loading ? 'Loading…' : placeholder}</span>
          )}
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
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleSearchKeyDown}
              />
            </div>
            <div className={styles.list()} role="listbox" aria-label={placeholder}>
              {filtered.length === 0 && <p className={styles.empty()}>{emptyMessage}</p>}
              {filtered.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={option.value === value}
                  className={styles.option()}
                  onClick={() => select(option.value)}
                >
                  {option.label}
                  {option.value === value && <Check className={styles.optionCheck()} />}
                </button>
              ))}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      {value && !isDisabled && (
        <button
          type="button"
          className={styles.clear()}
          onClick={() => onChange(null)}
          aria-label={`Remove ${selectedLabel}`}
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  )
}
