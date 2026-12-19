import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

type BitmapCanvasProps = {
  /**
   * Desenha em um quadrado de `size` × `size`. Passe uma função estável (useCallback ou fora do
   * componente): o desenho é refeito quando ela muda.
   */
  draw: (context: CanvasRenderingContext2D, size: number) => void
  /** Resolução do desenho em pixels; o tamanho na tela vem do className. */
  size: number
  className?: string
}

/**
 * Desenho decorativo pronto em bitmap. Em alguns celulares Android a GPU erra ao desenhar
 * máscaras, degradês translúcidos e muitos vetores: o Chrome divide a página em blocos, e um
 * bloco sai cortado ou com ruído. Aqui o desenho é feito uma vez, pela CPU
 * (willReadFrequently), e a GPU só precisa mostrar uma imagem.
 */
export function BitmapCanvas({ draw, size, className }: BitmapCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const context = ref.current?.getContext('2d', { willReadFrequently: true })
    if (!context) return
    context.clearRect(0, 0, size, size)
    context.save()
    draw(context, size)
    context.restore()
  }, [draw, size])

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className={cn('pointer-events-none', className)}
      aria-hidden
    />
  )
}
