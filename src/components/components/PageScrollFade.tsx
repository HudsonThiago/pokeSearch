import { tv } from 'tailwind-variants'
import { useWindowScrollEdges } from '@/hooks/useScrollEdges'

const pageScrollFade = tv({
  slots: {
    // Faixas fixas na cor do fundo que vão ficando transparentes: o conteúdo parece surgir ao
    // rolar. Ficam abaixo do header e do footer (z-20/z-30) e não bloqueiam cliques.
    // No desktop a de cima começa embaixo do header (64px); no mobile, no topo da tela.
    top: 'pointer-events-none fixed inset-x-0 top-0 z-10 h-12 bg-linear-to-b from-background to-transparent transition-opacity duration-300 md:top-16',
    // No mobile é mais alta para cobrir a área atrás do footer flutuante.
    bottom:
      'pointer-events-none fixed inset-x-0 bottom-0 z-10 h-32 bg-linear-to-t from-background from-30% to-transparent transition-opacity duration-300 md:h-16 md:from-0%',
  },
  variants: {
    visible: {
      true: {},
      false: { top: 'opacity-0', bottom: 'opacity-0' },
    },
  },
})

/** Degradê no topo e no pé da tela enquanto houver conteúdo para rolar naquela direção. */
export function PageScrollFade() {
  const { canScrollUp, canScrollDown } = useWindowScrollEdges()

  return (
    <>
      <div className={pageScrollFade({ visible: canScrollUp }).top()} aria-hidden />
      <div className={pageScrollFade({ visible: canScrollDown }).bottom()} aria-hidden />
    </>
  )
}
