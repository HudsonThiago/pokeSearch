import type { CSSProperties } from 'react'
import { NavLink } from 'react-router-dom'
import { tv } from 'tailwind-variants'
import pokeballIcon from '@/assets/images/pokeball.svg'
import { navItems } from '@/lib/navigation'

const navbar = tv({
  slots: {
    // Só no desktop: fixa no lado esquerdo, centralizada na altura da tela. Entre lg e
    // xl aparecem só as pokébolas (o nome vira tooltip); a partir do xl, os nomes também.
    root: 'fixed top-1/2 left-16 z-20 hidden -translate-y-1/2 lg:block xl:left-24',
    timeline: 'flex flex-col items-start',
    // Coluna da timeline: tudo fica centralizado nela (largura da pokébola).
    track: 'flex w-5 shrink-0 justify-center',
    // Bolinha nas pontas (início e fim) da timeline.
    cap: 'size-1.5 rounded-full bg-black/25',
    // Trecho de linha entre as pokébolas, arredondado e com um respiro nas pontas.
    segment: 'h-3 w-0.5 rounded-full bg-black/15',
    segmentTrack: 'py-1.5',
    link: 'group flex items-center gap-3 outline-none',
    label:
      'sr-only text-sm font-semibold text-muted-foreground transition xl:not-sr-only group-hover:text-foreground group-focus-visible:text-foreground',
    // O SVG vira máscara de um fundo preto: as partes desenhadas ficam pretas.
    dot: 'size-5 bg-black opacity-35 transition [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] group-hover:opacity-70',
  },
  variants: {
    active: {
      true: {
        label: 'text-foreground',
        dot: 'scale-125 opacity-100 group-hover:opacity-100',
      },
    },
  },
})

const dotStyle: CSSProperties = { maskImage: `url("${pokeballIcon}")` }

function TimelineCap() {
  const styles = navbar()

  return (
    <span className={styles.track()} aria-hidden>
      <span className={styles.cap()} />
    </span>
  )
}

function TimelineSegment() {
  const styles = navbar()

  return (
    <span className={styles.track({ className: styles.segmentTrack() })} aria-hidden>
      <span className={styles.segment()} />
    </span>
  )
}

export function Navbar() {
  const styles = navbar()

  return (
    <nav aria-label="Main navigation" className={styles.root()}>
      <div className={styles.timeline()}>
        <TimelineCap />

        <ol className={styles.timeline()}>
          {navItems.map(({ label, to }) => (
            <li key={to} className={styles.timeline()}>
              <TimelineSegment />

              <NavLink to={to} end title={label} className={styles.link()}>
                {({ isActive }) => {
                  const itemStyles = navbar({ active: isActive })

                  return (
                    <>
                      <span className={itemStyles.track()}>
                        <span className={itemStyles.dot()} style={dotStyle} />
                      </span>
                      <span className={itemStyles.label()}>{label}</span>
                    </>
                  )
                }}
              </NavLink>
            </li>
          ))}
        </ol>

        <TimelineSegment />
        <TimelineCap />
      </div>
    </nav>
  )
}
