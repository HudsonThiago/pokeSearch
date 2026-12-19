import type { EvolutionCondition } from '@/services/evolution'
import { getTypeLabel } from './pokemonTypes'

/** Qual ícone ou imagem representa cada parte do método evolutivo. */
export type EvolutionRequirementIcon =
  | { kind: 'item'; slug: string }
  | { kind: 'type'; type: string }
  | {
      kind:
        | 'level'
        | 'trade'
        | 'friendship'
        | 'affection'
        | 'beauty'
        | 'day'
        | 'night'
        | 'dusk'
        | 'move'
        | 'location'
        | 'female'
        | 'male'
        | 'rain'
        | 'party'
        | 'stats'
        | 'upside-down'
        | 'steps'
        | 'damage'
        | 'special'
    }

/** Uma parte do método evolutivo: ícone ou imagem e um texto curto. */
export type EvolutionRequirement = {
  icon: EvolutionRequirementIcon
  label: string
}

const timeOfDay: Record<string, { kind: 'day' | 'night' | 'dusk'; label: string }> = {
  day: { kind: 'day', label: 'During the day' },
  night: { kind: 'night', label: 'At night' },
  dusk: { kind: 'dusk', label: 'At dusk' },
}

// Gatilhos sem um campo próprio na PokéAPI, que só fazem sentido pelo nome.
const specialTriggers: Record<string, string> = {
  shed: 'Empty party slot and a Poké Ball',
  spin: 'Spin while holding a Sweet',
  'tower-of-darkness': 'Tower of Darkness',
  'tower-of-waters': 'Tower of Waters',
  'three-critical-hits': '3 critical hits in one battle',
  'take-damage': 'Take damage',
  'agile-style-move': 'Agile style move',
  'strong-style-move': 'Strong style move',
  'recoil-damage': 'Recoil damage',
  'use-move': 'Use a move',
  'three-defeated-bisharp': 'Defeat 3 Bisharp leaders',
  'gimmighoul-coins': '999 Gimmighoul coins',
}

const relativeStats: Record<number, string> = {
  1: 'Attack higher than Defense',
  0: 'Attack equal to Defense',
  [-1]: 'Defense higher than Attack',
}

const numberFormat = new Intl.NumberFormat('en-US')

/** Partes do método evolutivo, cada uma com o próprio ícone, ex.: [Nível 16] ou [Water Stone]. */
export function getEvolutionRequirements(condition: EvolutionCondition): EvolutionRequirement[] {
  const requirements: EvolutionRequirement[] = []
  const add = (icon: EvolutionRequirementIcon, label: string) => requirements.push({ icon, label })

  if (condition.trigger === 'use-item' && condition.itemSlug && condition.item) {
    add({ kind: 'item', slug: condition.itemSlug }, condition.item)
  }
  if (condition.trigger === 'trade') {
    add({ kind: 'trade' }, condition.tradeSpecies ? `Trade for ${condition.tradeSpecies}` : 'Trade')
  }
  if (condition.minLevel) add({ kind: 'level' }, `Level ${condition.minLevel}`)
  if (condition.minHappiness) add({ kind: 'friendship' }, 'High friendship')
  if (condition.minAffection) add({ kind: 'affection' }, 'High affection')
  if (condition.minBeauty) add({ kind: 'beauty' }, 'High beauty')
  if (condition.heldItemSlug && condition.heldItem) {
    add({ kind: 'item', slug: condition.heldItemSlug }, `Holding ${condition.heldItem}`)
  }
  if (condition.knownMove) add({ kind: 'move' }, `Knowing ${condition.knownMove}`)
  if (condition.usedMove) {
    const times = condition.minMoveCount ? ` ${condition.minMoveCount}×` : ''
    add({ kind: 'move' }, `Use ${condition.usedMove}${times}`)
  }
  if (condition.knownMoveType) {
    add(
      { kind: 'type', type: condition.knownMoveType },
      `${getTypeLabel(condition.knownMoveType)} move`,
    )
  }
  if (condition.partySpecies) add({ kind: 'party' }, `${condition.partySpecies} in the party`)
  if (condition.partyType) {
    add({ kind: 'type', type: condition.partyType }, `${getTypeLabel(condition.partyType)} type in the party`)
  }
  if (condition.relativePhysicalStats !== null) {
    add({ kind: 'stats' }, relativeStats[condition.relativePhysicalStats])
  }
  if (condition.gender) {
    add({ kind: condition.gender }, condition.gender === 'female' ? 'Female' : 'Male')
  }
  if (condition.timeOfDay) {
    const time = timeOfDay[condition.timeOfDay]
    if (time) add({ kind: time.kind }, time.label)
  }
  if (condition.needsRain) add({ kind: 'rain' }, 'While raining')
  if (condition.turnUpsideDown) add({ kind: 'upside-down' }, 'Console upside down')
  if (condition.location) add({ kind: 'location' }, `At ${condition.location}`)
  if (condition.minSteps) {
    add({ kind: 'steps' }, `Walk ${numberFormat.format(condition.minSteps)} steps`)
  }
  if (condition.minDamageTaken) {
    add({ kind: 'damage' }, `Take ${condition.minDamageTaken} damage`)
  }

  const special = specialTriggers[condition.trigger]
  // O gatilho especial só aparece se nenhum campo já explicou o que fazer.
  if (special && requirements.length === 0) add({ kind: 'special' }, special)

  if (requirements.length === 0) {
    add(
      condition.trigger === 'level-up' ? { kind: 'level' } : { kind: 'special' },
      condition.trigger === 'level-up' ? 'Level up' : 'Special condition',
    )
  }

  return requirements
}
