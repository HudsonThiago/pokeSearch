import { tv } from 'tailwind-variants'

// Gráfico de radar com um eixo por valor (6 eixos fazem um hexágono). Os valores formam um
// polígono preenchido com --chart-color (definida por quem usa).

const radarChart = tv({
  slots: {
    root: 'aspect-square w-full max-w-56 overflow-visible',
    grid: 'fill-none stroke-black/8',
    axis: 'stroke-black/8',
    area: 'fill-(--chart-color)/25 stroke-(--chart-color) [stroke-linejoin:round]',
    dot: 'fill-(--chart-color) stroke-white',
    // Área de hover maior que o ponto, para o tooltip ser fácil de acionar.
    hit: 'cursor-default fill-transparent',
    label: 'fill-muted-foreground text-[10px] font-semibold',
    value: 'fill-foreground text-[11px] font-bold',
  },
})

export type RadarAxis = {
  key: string
  label: string
  /** Rótulo curto no gráfico, quando o nome não cabe (ex.: "At. Esp."). */
  shortLabel?: string
  value: number
}

const SIZE = 200
const CENTER = SIZE / 2
const RADIUS = 62
const LABEL_RADIUS = RADIUS + 22
const RINGS = [0.25, 0.5, 0.75, 1]

type RadarChartProps = {
  /** Eixos no sentido horário, a partir do topo. */
  axes: readonly RadarAxis[]
  /** Valor que chega na ponta do gráfico. */
  max: number
  /** Nome do gráfico para leitores de tela (ex.: "EVs"). */
  label: string
  className?: string
}

export function RadarChart({ axes, max, label, className }: RadarChartProps) {
  const styles = radarChart()
  const angleOf = (index: number) => (Math.PI * 2 * index) / axes.length - Math.PI / 2

  function point(index: number, fraction: number) {
    const angle = angleOf(index)
    return {
      x: CENTER + Math.cos(angle) * RADIUS * fraction,
      y: CENTER + Math.sin(angle) * RADIUS * fraction,
    }
  }

  function toPoints(fractions: number[]) {
    return fractions
      .map((fraction, index) => {
        const { x, y } = point(index, fraction)
        return `${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ')
  }

  const fractions = axes.map(({ value }) => Math.min(1, Math.max(0, value / max)))
  const summary = axes.map((axis) => `${axis.label}: ${axis.value}`).join(', ')

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="img"
      aria-label={`${label}: ${summary}`}
      className={styles.root({ className })}
    >
      {RINGS.map((ring) => (
        <polygon key={ring} points={toPoints(axes.map(() => ring))} className={styles.grid()} />
      ))}
      {axes.map((axis, index) => {
        const end = point(index, 1)
        return <line key={axis.key} x1={CENTER} y1={CENTER} x2={end.x} y2={end.y} className={styles.axis()} />
      })}

      <polygon points={toPoints(fractions)} strokeWidth={2} className={styles.area()} />

      {axes.map((axis, index) => {
        const vertex = point(index, fractions[index])
        const angle = angleOf(index)
        const labelX = CENTER + Math.cos(angle) * LABEL_RADIUS
        const labelY = CENTER + Math.sin(angle) * LABEL_RADIUS
        // Rótulos à esquerda/direita alinhados para fora do gráfico; topo e base centralizados.
        const anchor = Math.abs(Math.cos(angle)) < 0.1 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end'

        return (
          <g key={axis.key}>
            {axis.value > 0 && (
              <circle cx={vertex.x} cy={vertex.y} r={4} strokeWidth={2} className={styles.dot()} />
            )}
            <circle cx={vertex.x} cy={vertex.y} r={12} className={styles.hit()}>
              <title>{`${axis.label}: ${axis.value}`}</title>
            </circle>
            <text x={labelX} y={labelY - 5} textAnchor={anchor} className={styles.label()}>
              {axis.shortLabel ?? axis.label}
            </text>
            <text x={labelX} y={labelY + 8} textAnchor={anchor} className={styles.value()}>
              {axis.value}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
