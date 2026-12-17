import { useState } from 'react'
import { House, Search } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { tv } from 'tailwind-variants'
import pokeballIcon from '@/assets/images/pokeball.svg'
import { ScreenFilterModal } from '@/components/modals/ScreenFilterModal'
import { ScreensModal } from '@/components/modals/ScreensModal'
import { useActiveFilterCount } from '@/hooks/useScreenFilters'

const mobileFooter = tv({
  slots: {
    // Só no mobile (no lugar do header): barra flutuante presa embaixo, acima da área segura
    // do iPhone (barra de gestos).
    root: 'fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex justify-center px-4 md:hidden',
    bar: 'flex h-16 w-full max-w-xs items-center justify-around rounded-full bg-white/90 px-3 shadow-lg ring-1 ring-black/5 backdrop-blur',
    button:
      'relative flex size-12 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-black/45 transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-6',
    // Ponto embaixo do ícone da tela atual.
    activeDot: 'absolute bottom-1 size-1 rounded-full bg-foreground',
    // Pokébola no meio, maior e escura, como a logo do header.
    pokeball:
      'flex size-14 -translate-y-3 cursor-pointer items-center justify-center rounded-full bg-foreground shadow-lg ring-4 ring-background transition outline-none hover:scale-105 focus-visible:ring-ring/50 active:scale-95',
    pokeballIcon: 'size-10',
    count:
      'absolute top-1 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background',
  },
  variants: {
    active: {
      true: { button: 'text-foreground' },
    },
  },
})

/** Navegação do mobile: Pokédex, telas do site (pokébola) e filtros da tela atual. */
export function MobileFooter() {
  const styles = mobileFooter()
  const [isScreensOpen, setIsScreensOpen] = useState(false)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const activeFilterCount = useActiveFilterCount()

  return (
    <>
      {/* Espaço no fim da página para o conteúdo não ficar escondido atrás da barra. */}
      <div className="h-28 shrink-0 md:hidden" aria-hidden />

      <footer className={styles.root()}>
        <nav aria-label="Navigation" className={styles.bar()}>
          <NavLink
            to="/"
            end
            aria-label="Pokédex"
            className={({ isActive }) => mobileFooter({ active: isActive }).button()}
          >
            {({ isActive }) => (
              <>
                <House />
                {isActive && <span className={styles.activeDot()} aria-hidden />}
              </>
            )}
          </NavLink>

          <button
            type="button"
            className={styles.pokeball()}
            aria-label="Site pages"
            aria-haspopup="dialog"
            onClick={() => setIsScreensOpen(true)}
          >
            <img src={pokeballIcon} alt="" className={styles.pokeballIcon()} />
          </button>

          <button
            type="button"
            className={styles.button()}
            aria-label={activeFilterCount ? `Search and filter (${activeFilterCount} active filters)` : 'Search and filter'}
            aria-haspopup="dialog"
            onClick={() => setIsFiltersOpen(true)}
          >
            <Search />
            {activeFilterCount > 0 && (
              <span className={styles.count()} aria-hidden>
                {activeFilterCount}
              </span>
            )}
          </button>
        </nav>
      </footer>

      <ScreensModal open={isScreensOpen} onOpenChange={setIsScreensOpen} />
      <ScreenFilterModal open={isFiltersOpen} onOpenChange={setIsFiltersOpen} />
    </>
  )
}
