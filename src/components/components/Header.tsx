import { useState } from 'react'
import { Keyboard, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { tv } from 'tailwind-variants'
import pokeballIcon from '@/assets/images/pokeball.svg'
import { SearchInput } from '@/components/inputs/SearchInput'
import { KeyboardShortcutsModal } from '@/components/modals/KeyboardShortcutsModal'
import { ScreenFilterModal } from '@/components/modals/ScreenFilterModal'
import { useHeaderSearch } from '@/hooks/useHeaderSearch'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { useActiveFilterCount } from '@/hooks/useScreenFilters'
import { Button } from '@/components/ui/button'

const header = tv({
  slots: {
    // No mobile o header some e a navegação fica no MobileFooter.
    root: 'sticky top-0 z-20 hidden bg-background/85 backdrop-blur md:block',
    // Mesma largura e margens do conteúdo principal das páginas.
    container:
      'mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:gap-6 sm:px-8 lg:px-16',
    brand: 'flex shrink-0 items-center gap-2 text-lg font-bold',
    // O SVG da pokébola é branco e cinza-claro, então fica sobre um círculo escuro.
    brandIconWrapper: 'flex size-9 items-center justify-center rounded-full bg-foreground',
    brandIcon: 'size-7',
    brandName: 'hidden sm:inline',
    actions: 'ml-auto flex min-w-0 flex-1 items-center justify-end gap-2',
    search: 'min-w-0 flex-1 sm:max-w-xs',
    // Botões arredondados no mesmo estilo da barra de pesquisa. No mobile só o ícone.
    button:
      'h-10 shrink-0 cursor-pointer rounded-full border-black/5 bg-white px-3 shadow-xs sm:px-4',
    buttonLabel: 'hidden sm:inline',
    // Quantidade de filtros ativos ao lado do botão de filtros.
    filterCount:
      'flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1.5 text-[11px] font-bold text-background',
    // Só a partir do sm: no celular normalmente não há teclado físico.
    shortcutsButton: 'hidden sm:inline-flex sm:px-3',
  },
})

export function Header() {
  const styles = header()
  const search = useHeaderSearch()
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  // O botão filtra a mesma listagem da busca: itens, golpes ou, nas outras telas, a Pokédex.
  const activeFilterCount = useActiveFilterCount()
  useKeyboardShortcuts([{ key: '?', action: () => setIsShortcutsOpen(true) }])

  return (
    <header className={styles.root()}>
      <div className={styles.container()}>
        <Link to="/" className={styles.brand()}>
          <span className={styles.brandIconWrapper()}>
            <img src={pokeballIcon} alt="" className={styles.brandIcon()} />
          </span>
          <span className={styles.brandName()}>PokeSearch</span>
        </Link>

        <div className={styles.actions()}>
          <form
            role="search"
            className={styles.search()}
            onSubmit={(event) => {
              event.preventDefault()
              search.onSubmit()
            }}
          >
            <SearchInput
              value={search.value}
              onChange={(event) => search.onChange(event.target.value)}
              placeholder={search.label}
              aria-label={search.label}
            />
          </form>

          <Button
            variant="outline"
            className={styles.button()}
            aria-label={activeFilterCount ? `Filters (${activeFilterCount} active)` : 'Filters'}
            aria-haspopup="dialog"
            onClick={() => setIsFiltersOpen(true)}
          >
            <SlidersHorizontal />
            <span className={styles.buttonLabel()}>Filters</span>
            {activeFilterCount > 0 && (
              <span className={styles.filterCount()} aria-hidden>
                {activeFilterCount}
              </span>
            )}
          </Button>

          <Button
            variant="outline"
            className={styles.button({ className: styles.shortcutsButton() })}
            aria-label="Keyboard shortcuts"
            aria-haspopup="dialog"
            aria-keyshortcuts="?"
            title="Keyboard shortcuts (?)"
            onClick={() => setIsShortcutsOpen(true)}
          >
            <Keyboard />
          </Button>
        </div>
      </div>

      <KeyboardShortcutsModal open={isShortcutsOpen} onOpenChange={setIsShortcutsOpen} />
      <ScreenFilterModal open={isFiltersOpen} onOpenChange={setIsFiltersOpen} />
    </header>
  )
}
