import type { ReactNode } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'

const pill = tv({
  base: 'inline-flex shrink-0 items-center rounded-full font-semibold whitespace-nowrap text-white',
  variants: {
    size: {
      sm: 'px-2 py-0.5 text-[11px]',
      md: 'px-3 py-1 text-xs',
    },
  },
  defaultVariants: { size: 'md' },
})

type PillProps = VariantProps<typeof pill> & {
  color: string
  className?: string
  children: ReactNode
}

/** Etiqueta arredondada colorida, no mesmo formato do badge de tipo. */
export function Pill({ color, size, className, children }: PillProps) {
  return (
    <span className={pill({ size, className })} style={{ backgroundColor: color }}>
      {children}
    </span>
  )
}
