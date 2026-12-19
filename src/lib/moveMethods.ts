import { formatSlug } from '@/services/api'

/** Abas dos modais de golpes; os métodos raros ficam juntos em "other". */
export type MoveMethodTab = 'level-up' | 'machine' | 'egg' | 'tutor' | 'other'

export const moveMethodLabels: Record<MoveMethodTab, string> = {
  'level-up': 'Level',
  machine: 'TM',
  egg: 'Egg',
  tutor: 'Tutor',
  other: 'Other',
}

export const moveMethodTabs = Object.keys(moveMethodLabels) as MoveMethodTab[]

/** Métodos raros, que ficam juntos na aba "Outros" com o nome ao lado do golpe. */
const otherMethodLabels: Record<string, string> = {
  'form-change': 'Form change',
  'stadium-surfing-pikachu': 'Surfing Pikachu (Stadium)',
  'light-ball-egg': 'Light Ball egg',
  'colosseum-purification': 'Purification (Colosseum)',
  'xd-shadow': 'Shadow move (XD)',
  'xd-purification': 'Purification (XD)',
  'zygarde-cube': 'Zygarde Cube',
  train: 'Training',
  reminder: 'Move reminder',
}

export function getMoveMethodTab(method: string): MoveMethodTab {
  return method in moveMethodLabels ? (method as MoveMethodTab) : 'other'
}

export function getOtherMethodLabel(method: string) {
  return otherMethodLabels[method] ?? formatSlug(method)
}

/** Nível 0 no level-up é o golpe aprendido ao evoluir. */
export function formatMoveLevel(level: number) {
  return level === 0 ? 'Evo.' : String(level)
}

/** Valor de um status do golpe; "—" quando ele não tem (ex.: poder de golpe de status). */
export function formatMoveStat(value: number | null, suffix = '') {
  return value === null ? '—' : `${value}${suffix}`
}
