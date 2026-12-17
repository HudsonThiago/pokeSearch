import { cn } from '@/lib/utils'
import { getStatLabel } from '@/lib/pokemonStats'
import { RadarChart } from './RadarChart'

// Gráfico de radar com os 6 status. A cor vem de --type-color (definida por quem usa).

// Ordem no sentido horário a partir do topo, com os pares ofensivo/defensivo lado a lado.
const AXES = ['hp', 'attack', 'defense', 'speed', 'special-defense', 'special-attack']

const shortLabels: Record<string, string> = {
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
}

type StatHexagonProps = {
  /** Valor por status (hp, attack...). Status sem valor contam como 0. */
  values: Partial<Record<string, number>>
  /** Valor que chega na ponta do hexágono. */
  max: number
  /** Nome do gráfico para leitores de tela (ex.: "EVs"). */
  label: string
  className?: string
}

export function StatHexagon({ values, max, label, className }: StatHexagonProps) {
  const axes = AXES.map((stat) => ({
    key: stat,
    label: getStatLabel(stat),
    shortLabel: shortLabels[stat],
    value: values[stat] ?? 0,
  }))

  return (
    <RadarChart
      axes={axes}
      max={max}
      label={label}
      className={cn('[--chart-color:var(--type-color)]', className)}
    />
  )
}
