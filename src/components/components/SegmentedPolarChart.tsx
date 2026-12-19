import { useCallback, type ComponentType, type ReactNode, type SVGProps } from 'react'
import { tv } from 'tailwind-variants'
import { BitmapCanvas } from './BitmapCanvas'

// Gráfico polar segmentado: o círculo é dividido em uma fatia por valor, e cada fatia em
// faixas concêntricas que se acendem do centro para fora, na cor da fatia, conforme o valor.
// O ícone de cada fatia fica do lado de fora, no meio dela.
// As faixas são um bitmap (BitmapCanvas); o SVG por cima tem os ícones, o miolo e os tooltips.

const segmentedPolarChart = tv({
  slots: {
    root: 'relative aspect-square w-full max-w-60',
    bands: 'absolute inset-0 size-full',
    overlay: 'absolute inset-0 size-full overflow-visible',
    // Sem desenho nenhum, só a área do tooltip.
    hit: 'cursor-default fill-none [pointer-events:all]',
    centerRing: 'fill-none stroke-black/8',
  },
})

export type PolarSegment = {
  key: string
  label: string
  value: number
  color: string
  icon?: ComponentType<SVGProps<SVGSVGElement>>
}

const SIZE = 200
/** Resolução do bitmap: o triplo do maior tamanho na tela (256px). */
const RESOLUTION = 768
const BACKDROP_COLOR = 'rgba(0, 0, 0, 0.03)'
const TRACK_COLOR = 'rgba(0, 0, 0, 0.06)'
const CENTER = SIZE / 2
const INNER_RADIUS = 24
const OUTER_RADIUS = 74
/** Espaço entre as faixas e entre as fatias, em unidades do viewBox. */
const GAP = 3
/** Ícones bem afastados do gráfico; passam um pouco do viewBox (o svg é overflow-visible). */
const ICON_RADIUS = 101
const ICON_SIZE = 18

/** Ponto no círculo; o ângulo 0 é o topo e cresce no sentido horário. */
function polar(radius: number, angle: number) {
  return {
    x: CENTER + Math.sin(angle) * radius,
    y: CENTER - Math.cos(angle) * radius,
  }
}

/**
 * Faixa de anel entre dois raios e dois ângulos. O espaço entre as fatias é recuado em
 * unidades do viewBox (não em graus), para as bordas ficarem paralelas.
 */
function bandPath(innerRadius: number, outerRadius: number, start: number, end: number) {
  const outerInset = GAP / 2 / outerRadius
  const innerInset = GAP / 2 / innerRadius
  const p1 = polar(outerRadius, start + outerInset)
  const p2 = polar(outerRadius, end - outerInset)
  const p3 = polar(innerRadius, end - innerInset)
  const p4 = polar(innerRadius, start + innerInset)
  const largeArc = end - start > Math.PI ? 1 : 0
  const f = (n: number) => n.toFixed(2)

  return [
    `M ${f(p1.x)} ${f(p1.y)}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${f(p2.x)} ${f(p2.y)}`,
    `L ${f(p3.x)} ${f(p3.y)}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${f(p4.x)} ${f(p4.y)}`,
    'Z',
  ].join(' ')
}

type SegmentedPolarChartProps = {
  /** Fatias no sentido horário; a primeira fica centrada no topo. */
  segments: readonly PolarSegment[]
  /** Valor que acende todas as faixas. */
  max: number
  /** Quantas faixas cada fatia tem (cada uma vale max / levels). */
  levels: number
  /** Nome do gráfico para leitores de tela (ex.: "Sabores"). */
  label: string
  /** Conteúdo no miolo, em coordenadas do viewBox (200×200, centro em 100,100). */
  center?: ReactNode
  className?: string
}

export function SegmentedPolarChart({
  segments,
  max,
  levels,
  label,
  center,
  className,
}: SegmentedPolarChartProps) {
  const styles = segmentedPolarChart()
  const slice = (Math.PI * 2) / segments.length
  const summary = segments.map((segment) => `${segment.label}: ${segment.value}`).join(', ')

  // As fatias viram texto para o desenho só ser refeito quando os valores ou as cores mudam
  // (a lista é recriada a cada render de quem usa).
  const slices = JSON.stringify(segments.map(({ value, color }) => ({ value, color })))

  const drawBands = useCallback(
    (context: CanvasRenderingContext2D, size: number) => {
      const bands: { value: number; color: string }[] = JSON.parse(slices)
      const angle = (Math.PI * 2) / bands.length
      const step = max / levels
      const bandWidth = (OUTER_RADIUS - INNER_RADIUS - GAP * (levels - 1)) / levels

      const fillPath = (path: string, color: string) => {
        context.fillStyle = color
        context.fill(new Path2D(path))
      }

      context.scale(size / SIZE, size / SIZE)
      context.fillStyle = BACKDROP_COLOR
      context.beginPath()
      context.arc(CENTER, CENTER, OUTER_RADIUS + 6, 0, Math.PI * 2)
      context.fill()

      bands.forEach(({ value, color }, index) => {
        // A primeira fatia fica centrada no topo.
        const start = index * angle - angle / 2
        const end = start + angle

        for (let level = 0; level < levels; level++) {
          const inner = INNER_RADIUS + level * (bandWidth + GAP)
          // Quanto desta faixa o valor acende (0 a 1); a faixa parcial acende até o meio.
          const filled = Math.min(1, Math.max(0, (value - level * step) / step))
          fillPath(bandPath(inner, inner + bandWidth, start, end), TRACK_COLOR)
          if (filled > 0) fillPath(bandPath(inner, inner + bandWidth * filled, start, end), color)
        }
      })
    },
    [slices, max, levels],
  )

  return (
    <div className={styles.root({ className })}>
      <BitmapCanvas draw={drawBands} size={RESOLUTION} className={styles.bands()} />
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label={`${label}: ${summary}`}
        className={styles.overlay()}
      >
        {segments.map((segment, index) => {
          // A primeira fatia fica centrada no topo.
          const start = index * slice - slice / 2
          const end = start + slice
          const Icon = segment.icon
          const iconCenter = polar(ICON_RADIUS, index * slice)

          return (
            <g key={segment.key}>
              {/* A fatia inteira aciona o tooltip, não só as faixas acesas. */}
              <path d={bandPath(INNER_RADIUS, OUTER_RADIUS, start, end)} className={styles.hit()}>
                <title>{`${segment.label}: ${segment.value}`}</title>
              </path>

              {Icon && (
                <Icon
                  x={iconCenter.x - ICON_SIZE / 2}
                  y={iconCenter.y - ICON_SIZE / 2}
                  width={ICON_SIZE}
                  height={ICON_SIZE}
                  color={segment.color}
                  strokeOpacity={segment.value > 0 ? 1 : 0.35}
                  aria-hidden
                />
              )}
            </g>
          )
        })}

        <circle cx={CENTER} cy={CENTER} r={INNER_RADIUS - GAP - 1} className={styles.centerRing()} />
        {center}
      </svg>
    </div>
  )
}
