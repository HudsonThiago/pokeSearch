import type { ReactNode } from 'react'
import { tv } from 'tailwind-variants'

const segmentedTabs = tv({
  slots: {
    root: 'grid auto-cols-fr grid-flow-col gap-1 rounded-full bg-black/5 p-1',
    tab: 'inline-flex h-8 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-sm font-semibold text-muted-foreground transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-3.5 [&_svg]:shrink-0',
    label: 'truncate',
    count: 'text-xs font-bold opacity-60',
    // Bolinha entre o nome e o número.
    separator: 'size-1 shrink-0 rounded-full bg-current opacity-40',
  },
  variants: {
    selected: { true: { tab: 'bg-white text-foreground shadow-xs' } },
    // Menos espaço por aba no mobile, para nomes longos (ex.: "Resistências" + número) caberem
    // em três abas lado a lado.
    dense: {
      true: {
        tab: 'gap-1 px-1 text-xs sm:gap-1.5 sm:px-2 sm:text-sm',
        count: 'text-[11px] sm:text-xs',
      },
    },
  },
})

export type SegmentedTab<T extends string> = {
  value: T
  label: string
  icon?: ReactNode
  /** Número pequeno ao lado do nome (ex.: quantidade de favoritos). */
  count?: number
}

type SegmentedTabsProps<T extends string> = {
  label: string
  tabs: readonly SegmentedTab<T>[]
  value: T
  onChange: (value: T) => void
  /** Abas mais compactas no mobile. */
  dense?: boolean
  className?: string
}

/** Abas lado a lado, com a escolhida em destaque (fundo branco). */
export function SegmentedTabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
  dense = false,
  className,
}: SegmentedTabsProps<T>) {
  const styles = segmentedTabs({ dense })

  return (
    <div
      role="tablist"
      aria-label={label}
      className={styles.root({ className })}
    >
      {tabs.map((tab) => {
        const isSelected = tab.value === value
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isSelected}
            className={styles.tab({ selected: isSelected, dense })}
            onClick={() => onChange(tab.value)}
          >
            {tab.icon}
            <span className={styles.label()}>{tab.label}</span>
            {tab.count !== undefined && (
              <>
                {dense && <span className={styles.separator()} aria-hidden />}
                <span className={styles.count()}>{tab.count}</span>
              </>
            )}
          </button>
        )
      })}
    </div>
  )
}
