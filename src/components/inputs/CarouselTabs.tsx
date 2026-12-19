import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { tv } from 'tailwind-variants'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { SegmentedTabs, type SegmentedTab } from './SegmentedTabs'

const carouselTabs = tv({
  slots: {
    // A partir de sm as abas cabem lado a lado. No mobile viram um carrossel cíclico de três
    // por vez: a escolhida no meio, a anterior e a próxima dos lados (dando a volta na
    // lista). Setas e arrasto escolhem a vizinha; as abas que sobram ficam escondidas à
    // direita (overflow-hidden). Setas pequenas e coladas, para caber "Outros" + número.
    root: 'flex shrink-0 items-center gap-0.5',
    arrow:
      'flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition outline-none hover:bg-black/5 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 sm:hidden [&_svg]:size-4',
    // A animação fica nas abas (filhos), não na barra: o fundo cinza não se mexe.
    tabs: 'min-w-0 flex-1 auto-cols-[minmax(max-content,1fr)] max-sm:auto-cols-[calc((100%-0.5rem)/3)] max-sm:overflow-hidden max-sm:[&>*]:animate-in max-sm:[&>*]:fade-in-60 max-sm:[&>*]:duration-200',
  },
  variants: {
    // Animação do carrossel: as abas entram deslizando do lado para onde ele andou.
    slide: {
      next: { tabs: 'max-sm:[&>*]:slide-in-from-right-full' },
      previous: { tabs: 'max-sm:[&>*]:slide-in-from-left-full' },
      none: { tabs: 'max-sm:[&>*]:animate-none' },
    },
  },
})

type CarouselTabsProps<T extends string> = {
  label: string
  /** O que cada aba é, para o nome das setas (ex.: "method" → "Next method"). */
  itemLabel: string
  tabs: readonly SegmentedTab<T>[]
  value: T
  onChange: (value: T) => void
}

/** Abas lado a lado que, no mobile, viram um carrossel cíclico de três por vez. */
export function CarouselTabs<T extends string>({
  label,
  itemLabel,
  tabs,
  value,
  onChange,
}: CarouselTabsProps<T>) {
  const tabIndex = tabs.findIndex((tab) => tab.value === value)

  // No mobile a lista começa na aba anterior à escolhida, para a escolhida ficar no meio das
  // três visíveis; depois da última vem a primeira. No desktop as abas ficam na ordem normal.
  const isMobile = !useMediaQuery('(min-width: 640px)')
  const visibleTabs = isMobile
    ? tabs.map((_, offset) => tabs[(tabIndex - 1 + offset + tabs.length) % tabs.length])
    : tabs
  // Para que lado o carrossel andou por último (a animação das abas segue esse lado).
  const [slide, setSlide] = useState<'next' | 'previous' | 'none'>('none')
  const styles = carouselTabs({ slide })
  const swipeStartRef = useRef<number | null>(null)

  /** Escolhe a aba e anota o lado, para as abas entrarem deslizando dele. */
  function selectTab(next: T) {
    const index = tabs.findIndex((tab) => tab.value === next)
    if (index === tabIndex) return
    // No carrossel só as vizinhas aparecem, e na volta da lista a primeira vem depois da
    // última. Nas outras (desktop, sem animação) vale a posição.
    const isNext = index === (tabIndex + 1) % tabs.length
    const isPrevious = index === (tabIndex - 1 + tabs.length) % tabs.length
    setSlide(isNext ? 'next' : isPrevious ? 'previous' : index > tabIndex ? 'next' : 'previous')
    onChange(next)
  }

  /** Setas e arrasto: a aba vizinha, dando a volta na lista. */
  function selectNeighborTab(direction: 1 | -1) {
    setSlide(direction === 1 ? 'next' : 'previous')
    onChange(tabs[(tabIndex + direction + tabs.length) % tabs.length].value)
  }

  // Arrastar o carrossel para o lado (mais de 40px) passa para a aba vizinha.
  function handleSwipeEnd(x: number) {
    const start = swipeStartRef.current
    swipeStartRef.current = null
    if (start === null || Math.abs(x - start) < 40) return
    selectNeighborTab(x < start ? 1 : -1)
  }

  return (
    <div
      className={styles.root()}
      onPointerDown={(event) => (swipeStartRef.current = isMobile ? event.clientX : null)}
      onPointerUp={(event) => handleSwipeEnd(event.clientX)}
      onPointerCancel={() => (swipeStartRef.current = null)}
    >
      <button
        type="button"
        className={styles.arrow()}
        onClick={() => selectNeighborTab(-1)}
        aria-label={`Previous ${itemLabel}`}
      >
        <ChevronLeft />
      </button>
      {/* A key nova a cada troca remonta as abas no mobile, para a animação rodar de novo. */}
      <SegmentedTabs
        key={isMobile ? value : 'desktop'}
        label={label}
        tabs={visibleTabs}
        value={value}
        onChange={selectTab}
        dense
        className={styles.tabs()}
      />
      <button
        type="button"
        className={styles.arrow()}
        onClick={() => selectNeighborTab(1)}
        aria-label={`Next ${itemLabel}`}
      >
        <ChevronRight />
      </button>
    </div>
  )
}
