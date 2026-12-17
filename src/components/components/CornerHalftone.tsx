import type { CSSProperties } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'
import { createHalftoneDataUrl } from '@/lib/halftone'

// Halftone no canto superior direito de um card. O pai precisa de `relative` e
// `overflow-hidden`; o conteúdo que deve ficar por cima precisa de `relative`.
const cornerHalftone = tv({
  // Círculo centrado um pouco acima e à direita do canto. A máscara deixa o centro opaco e vai
  // sumindo até a borda do círculo.
  base: 'pointer-events-none absolute top-0 right-0 aspect-square translate-x-1/3 -translate-y-[62%] bg-size-[100%_100%] bg-no-repeat [mask-image:radial-gradient(circle_closest-side,black,transparent)]',
  variants: {
    // Diâmetro em relação à largura do card: cards estreitos (vagas do time) precisam de um
    // círculo maior para o efeito aparecer.
    size: {
      md: 'w-[90%]',
      lg: 'w-[160%]',
    },
  },
  defaultVariants: { size: 'md' },
})

// Gerado uma vez e compartilhado por todos os cards.
const halftoneStyle: CSSProperties = { backgroundImage: createHalftoneDataUrl() }

export function CornerHalftone({
  size,
  className,
}: VariantProps<typeof cornerHalftone> & { className?: string }) {
  return <div className={cornerHalftone({ size, className })} style={halftoneStyle} aria-hidden />
}
