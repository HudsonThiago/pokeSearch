import { useCallback } from 'react'
import { createHalftoneDots } from '@/lib/halftone'
import { BitmapCanvas } from './BitmapCanvas'

/** O dobro do maior tamanho na tela (uns 416px), para ficar nítido em telas de alta densidade. */
const RESOLUTION = 832

/** Raio do brilho em relação ao do halftone, que vai até a borda do desenho. */
const GLOW_RADIUS = 0.915
const GLOW_OPACITY = 0.45
const HALFTONE_OPACITY = 0.14

const dots = createHalftoneDots({ maxDotScale: 1 })

/** Círculo atrás da imagem principal (Pokémon e item): brilho na cor da página e halftone. */
export function HeroBackdrop({ color }: { /** Cor em hexadecimal (#RRGGBB). */ color: string }) {
  const draw = useCallback(
    (context: CanvasRenderingContext2D, size: number) => {
      // Coordenadas do halftone: centro em 0,0 e raio 1.
      context.scale(size / 2, size / 2)
      context.translate(1, 1)

      const fillCircle = (radius: number, opacity: number, fill: string) => {
        const gradient = context.createRadialGradient(0, 0, 0, 0, 0, radius)
        const alpha = Math.round(opacity * 255).toString(16).padStart(2, '0')
        gradient.addColorStop(0, `${fill}${alpha}`)
        gradient.addColorStop(1, `${fill}00`)
        context.fillStyle = gradient
        context.fill()
      }

      context.beginPath()
      context.arc(0, 0, GLOW_RADIUS, 0, Math.PI * 2)
      fillCircle(GLOW_RADIUS, GLOW_OPACITY, color)

      // Todos os pontos num caminho só: os que se unem não escurecem onde se sobrepõem.
      context.beginPath()
      for (const { x, y, radius } of dots) {
        context.moveTo(x + radius, y)
        context.arc(x, y, radius, 0, Math.PI * 2)
      }
      fillCircle(1, HALFTONE_OPACITY, '#000000')
    },
    [color],
  )

  // Um pouco maior que a área da imagem.
  return (
    <BitmapCanvas
      draw={draw}
      size={RESOLUTION}
      className="absolute top-1/2 left-1/2 size-[130%] max-w-none -translate-x-1/2 -translate-y-1/2"
    />
  )
}
