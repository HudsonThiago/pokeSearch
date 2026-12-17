import type { ReactNode } from 'react'
import { tv } from 'tailwind-variants'

const chipGroup = tv({
  slots: {
    // No mobile os chips rolam na horizontal; a partir do sm quebram em linhas.
    root: '-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0',
    chip: 'h-9 shrink-0 cursor-pointer rounded-full border border-black/5 bg-white px-4 text-sm font-semibold whitespace-nowrap text-muted-foreground shadow-xs transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
  },
  variants: {
    selected: {
      true: { chip: 'border-foreground bg-foreground text-background hover:text-background' },
    },
    // Chip redondo só com um símbolo; o nome fica no aria-label e no title.
    symbolOnly: {
      true: { chip: 'flex w-9 items-center justify-center px-0 text-base' },
    },
  },
})

type ChipOption<T extends string> = {
  value: T
  label: string
  /** Mostrado no lugar do nome (ex.: um símbolo). */
  symbol?: ReactNode
}

type ChipGroupProps<T extends string> = {
  label: string
  options: readonly ChipOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

/** Escolha única entre opções exibidas como chips arredondados. */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: ChipGroupProps<T>) {
  const styles = chipGroup()

  return (
    <div role="radiogroup" aria-label={label} className={styles.root({ className })}>
      {options.map((option) => {
        const isSelected = option.value === value

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={option.symbol ? option.label : undefined}
            title={option.symbol ? option.label : undefined}
            className={styles.chip({ selected: isSelected, symbolOnly: Boolean(option.symbol) })}
            onClick={() => onChange(option.value)}
          >
            {option.symbol ?? option.label}
          </button>
        )
      })}
    </div>
  )
}
