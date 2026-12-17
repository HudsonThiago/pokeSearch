import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { tv } from 'tailwind-variants'
import { useMediaQuery } from '@/hooks/useMediaQuery'

const toggleChipGroup = tv({
  slots: {
    root: 'flex flex-wrap gap-2',
    chip: 'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-black/5 bg-white px-3.5 text-sm font-semibold whitespace-nowrap text-muted-foreground shadow-xs transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-muted-foreground',
    chipLabel: 'truncate',
    icon: 'size-5 shrink-0 rounded-full',
    hint: 'text-xs font-normal opacity-70',
    // Carrossel: setas nas laterais e a faixa de chips no meio.
    carousel: 'flex items-center gap-1.5',
    track:
      'flex min-w-0 flex-1 snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    arrow:
      'flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-black/60 shadow-xs transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40',
  },
  variants: {
    layout: {
      wrap: {},
      // Chips do mesmo tamanho em colunas.
      grid: {
        root: 'grid',
        chip: 'w-full min-w-0 justify-center px-2',
      },
      // Cada chip ocupa uma fração da faixa (largura no style), nome em cima e dica embaixo.
      carousel: {
        chip: 'h-auto snap-start flex-col justify-center gap-0 rounded-2xl px-1 py-1.5 leading-tight',
      },
    },
    // Posição do conteúdo dentro dos chips do grid.
    align: {
      center: {},
      start: { chip: 'justify-start px-3' },
    },
    columns: {
      2: { root: 'grid-cols-2' },
      // No mobile, três colunas apertam demais os chips: ficam duas.
      3: { root: 'grid-cols-2 sm:grid-cols-3' },
    },
    selected: {
      true: { chip: 'border-foreground bg-foreground text-background hover:text-background' },
    },
    colored: {
      true: {},
    },
  },
  compoundVariants: [
    // Chips com cor própria (ex.: tipos) ficam na cor quando escolhidos.
    { selected: true, colored: true, class: { chip: 'border-transparent text-white hover:text-white' } },
  ],
  defaultVariants: {
    layout: 'wrap',
    align: 'center',
  },
})

export type ToggleChipOption<T extends string> = {
  value: T
  label: string
  /** Texto menor ao lado do nome (ex.: região da geração). */
  hint?: string
  iconUrl?: string
  /** Cor de fundo do chip quando escolhido. */
  color?: string
}

type ToggleChipLayout =
  | { layout?: 'wrap' }
  | { layout: 'grid'; columns: 2 | 3 }
  | {
      layout: 'carousel'
      visibleCount: number
      /** Chips visíveis no mobile (abaixo de 640px); as setas passam de um em um. */
      mobileVisibleCount?: number
    }

type ToggleChipGroupProps<T extends string> = ToggleChipLayout & {
  label: string
  options: readonly ToggleChipOption<T>[]
  value: readonly T[]
  onChange: (value: T[]) => void
  /** Sem multiple, escolher um chip troca o anterior. Clicar no escolhido desmarca. */
  multiple?: boolean
  /** Máximo de chips marcados (com multiple); ao chegar nele, os outros ficam desabilitados. */
  max?: number
  /** Conteúdo dos chips à esquerda em vez de centralizado. */
  align?: 'start' | 'center'
  className?: string
}

/** Setas habilitadas conforme a posição da rolagem da faixa do carrossel. */
function useCarouselScroll() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [canScroll, setCanScroll] = useState({ previous: false, next: false })

  const update = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    setCanScroll({
      previous: track.scrollLeft > 1,
      next: track.scrollLeft + track.clientWidth < track.scrollWidth - 1,
    })
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    update()
    const observer = new ResizeObserver(update)
    observer.observe(track)
    return () => observer.disconnect()
  }, [update])

  /** Rola uma "página" (a largura visível) ou um único chip para o lado. */
  function scroll(direction: 1 | -1, step: 'page' | 'item') {
    const track = trackRef.current
    if (!track) return
    const firstChip = track.firstElementChild as HTMLElement | null
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    const distance =
      step === 'item' && firstChip ? firstChip.offsetWidth + gap : track.clientWidth
    track.scrollBy({ left: direction * distance, behavior: 'smooth' })
  }

  return { trackRef, canScroll, onScroll: update, scroll }
}

/** Chips que podem ser marcados e desmarcados, com uma ou várias escolhas. */
export function ToggleChipGroup<T extends string>(props: ToggleChipGroupProps<T>) {
  const { label, options, value, onChange, multiple = false, max, align, className } = props
  const layout = props.layout ?? 'wrap'
  const columns = props.layout === 'grid' ? props.columns : undefined
  const styles = toggleChipGroup({ layout, columns, align })
  const isAtMax = multiple && max !== undefined && value.length >= max
  const carousel = useCarouselScroll()
  const isWide = useMediaQuery('(min-width: 640px)')
  const mobileVisibleCount = props.layout === 'carousel' ? props.mobileVisibleCount : undefined
  const isMobileCarousel = !isWide && mobileVisibleCount !== undefined
  const visibleCount =
    props.layout === 'carousel'
      ? isMobileCarousel
        ? mobileVisibleCount
        : props.visibleCount
      : undefined
  const scrollStep = isMobileCarousel ? 'item' : 'page'
  // No carrossel, visibleCount chips dividem a largura da faixa (descontando o gap de 0.5rem).
  const carouselBasis =
    visibleCount !== undefined
      ? `calc((100% - ${visibleCount - 1} * 0.5rem) / ${visibleCount})`
      : undefined

  function toggle(option: T) {
    if (value.includes(option)) {
      onChange(value.filter((item) => item !== option))
    } else {
      onChange(multiple ? [...value, option] : [option])
    }
  }

  const chips = options.map((option) => {
    const isSelected = value.includes(option.value)
    const isColored = Boolean(option.color)

    return (
      <button
        key={option.value}
        type="button"
        aria-pressed={isSelected}
        disabled={isAtMax && !isSelected}
        title={option.hint ? `${option.label} (${option.hint})` : option.label}
        className={styles.chip({ selected: isSelected, colored: isColored })}
        style={{
          flexBasis: carouselBasis,
          backgroundColor: isSelected && option.color ? option.color : undefined,
        }}
        onClick={() => toggle(option.value)}
      >
        {option.iconUrl && <img src={option.iconUrl} alt="" className={styles.icon()} />}
        <span className={styles.chipLabel()}>{option.label}</span>
        {option.hint && <span className={styles.hint()}>{option.hint}</span>}
      </button>
    )
  })

  if (props.layout === 'carousel') {
    return (
      <div className={styles.carousel({ className })}>
        <button
          type="button"
          className={styles.arrow()}
          aria-label="Previous"
          disabled={!carousel.canScroll.previous}
          onClick={() => carousel.scroll(-1, scrollStep)}
        >
          <ChevronLeft className="size-4" />
        </button>
        <div
          ref={carousel.trackRef}
          role="group"
          aria-label={label}
          className={styles.track()}
          onScroll={carousel.onScroll}
        >
          {chips}
        </div>
        <button
          type="button"
          className={styles.arrow()}
          aria-label="Next"
          disabled={!carousel.canScroll.next}
          onClick={() => carousel.scroll(1, scrollStep)}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    )
  }

  return (
    <div role="group" aria-label={label} className={styles.root({ className })}>
      {chips}
    </div>
  )
}
