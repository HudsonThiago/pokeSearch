import type { CSSProperties } from 'react'
import { createHalftoneDataUrl } from '@/lib/halftone'

// Fundo do card horizontal em paralelogramo, usado no card mobile das listagens
// (CollectionCard) e no card de golpe (MoveCard). A cor do degradê vem de --card-color.

// Degradê inclinado: da direita para a esquerda girado 30° (240°), com a cor do card
// partindo do canto superior direito e chegando ao branco em 55%.
export const mobileCardShape =
  'absolute inset-0 overflow-hidden rounded-2xl bg-white bg-linear-240 from-(--card-color)/50 to-white to-55% shadow-xs skew-x-6'

// Elipse centrada no canto superior direito: semieixo vertical de 40% da largura do card
// e horizontal de 65% (MOBILE_HALFTONE_ASPECT = 65 / 40), mais larga que alta.
// O -skew-x-6 desfaz a inclinação para a elipse não ficar torta. A máscara deixa
// o centro opaco e vai ficando translúcida até a borda da elipse.
export const mobileCardHalftone =
  'absolute top-0 right-0 aspect-[13/8] w-[130%] translate-x-1/2 -translate-y-1/2 bg-size-[100%_100%] bg-no-repeat [mask-image:radial-gradient(ellipse_closest-side,black,transparent)] -skew-x-6'

// No mobile a grade é inclinada em 60°. O raio do ponto cai linearmente do centro até a
// borda: raio = espaçamento × maxDotScale × (1 − distância). Os pontos se tocam quando o
// raio chega a metade do espaçamento, então para ficarem juntos até 30% do raio:
// maxDotScale × (1 − 0,3) = 0,5 → maxDotScale ≈ 0,71.
// O espaçamento é relativo ao semieixo vertical da elipse (40% da largura do card): 0,11 dá bolinhas
// de uns 4,5% da largura do card. A opacidade maior deixa o efeito forte mesmo com elas pequenas.
const MOBILE_MERGE_UNTIL = 0.3
/** Largura ÷ altura da elipse do halftone mobile (igual ao aspect-[13/8] da classe). */
const MOBILE_HALFTONE_ASPECT = 13 / 8
export const mobileHalftoneStyle: CSSProperties = {
  backgroundImage: createHalftoneDataUrl({
    angle: 60,
    spacing: 0.11,
    aspect: MOBILE_HALFTONE_ASPECT,
    maxDotScale: 0.5 / (1 - MOBILE_MERGE_UNTIL),
    opacity: 0.17,
  }),
}
