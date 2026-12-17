import { Flame, Heart, Shield, ShieldHalf, Sword, Zap, type LucideIcon } from 'lucide-react'

const statLabels: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
}

/** Maior valor base possível de um status (Blissey tem 255 de HP). */
export const MAX_BASE_STAT = 255

export function getStatLabel(stat: string) {
  return statLabels[stat] ?? stat
}

const statIcons: Record<string, LucideIcon> = {
  hp: Heart,
  attack: Sword,
  defense: Shield,
  'special-attack': Flame,
  'special-defense': ShieldHalf,
  speed: Zap,
}

/** Ícone do status (ex.: coração para HP). Undefined para status desconhecidos. */
export function getStatIcon(stat: string): LucideIcon | undefined {
  return statIcons[stat]
}

export function formatPokemonNumber(id: number) {
  return `#${String(id).padStart(4, '0')}`
}

/** Status na ordem dos jogos. */
export const STAT_NAMES = ['hp', 'attack', 'defense', 'special-attack', 'special-defense', 'speed']

type StatInput = {
  stat: string
  base: number
  level: number
  iv: number
  ev: number
  /** 1,1 se a natureza aumenta o status, 0,9 se diminui e 1 se não muda. */
  natureMultiplier: number
}

/**
 * Valor real do status com a fórmula dos jogos (3ª geração em diante). O HP não sofre
 * efeito da natureza; Shedinja (HP base 1) sempre tem 1 de HP.
 */
export function calculateStat({ stat, base, level, iv, ev, natureMultiplier }: StatInput) {
  const core = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100)
  if (stat === 'hp') return base === 1 ? 1 : core + level + 10
  // Em inteiros, como nos jogos: (x × 110) / 100 evita erros de ponto flutuante do x × 1,1.
  return Math.floor(((core + 5) * Math.round(natureMultiplier * 100)) / 100)
}
