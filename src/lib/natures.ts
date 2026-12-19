// Naturezas dos jogos. São fixas desde a 3ª geração, então ficam aqui em vez de virem da
// PokéAPI (seriam 25 requisições só para saber qual status cada uma sobe e desce).

export type Nature = {
  /** Slug da PokéAPI. */
  name: string
  /** Status que sobe 10%; as naturezas neutras não mudam nada. */
  increased: string | null
  decreased: string | null
}

export const NATURES: Nature[] = [
  { name: 'hardy', increased: null, decreased: null },
  { name: 'lonely', increased: 'attack', decreased: 'defense' },
  { name: 'brave', increased: 'attack', decreased: 'speed' },
  { name: 'adamant', increased: 'attack', decreased: 'special-attack' },
  { name: 'naughty', increased: 'attack', decreased: 'special-defense' },
  { name: 'bold', increased: 'defense', decreased: 'attack' },
  { name: 'docile', increased: null, decreased: null },
  { name: 'relaxed', increased: 'defense', decreased: 'speed' },
  { name: 'impish', increased: 'defense', decreased: 'special-attack' },
  { name: 'lax', increased: 'defense', decreased: 'special-defense' },
  { name: 'timid', increased: 'speed', decreased: 'attack' },
  { name: 'hasty', increased: 'speed', decreased: 'defense' },
  { name: 'serious', increased: null, decreased: null },
  { name: 'jolly', increased: 'speed', decreased: 'special-attack' },
  { name: 'naive', increased: 'speed', decreased: 'special-defense' },
  { name: 'modest', increased: 'special-attack', decreased: 'attack' },
  { name: 'mild', increased: 'special-attack', decreased: 'defense' },
  { name: 'quiet', increased: 'special-attack', decreased: 'speed' },
  { name: 'bashful', increased: null, decreased: null },
  { name: 'rash', increased: 'special-attack', decreased: 'special-defense' },
  { name: 'calm', increased: 'special-defense', decreased: 'attack' },
  { name: 'gentle', increased: 'special-defense', decreased: 'defense' },
  { name: 'sassy', increased: 'special-defense', decreased: 'speed' },
  { name: 'careful', increased: 'special-defense', decreased: 'special-attack' },
  { name: 'quirky', increased: null, decreased: null },
]

/** Multiplicador da natureza no status: 1,1 se aumenta, 0,9 se diminui, 1 se não muda. */
export function getNatureMultiplier(natureName: string | undefined, stat: string) {
  const nature = NATURES.find(({ name }) => name === natureName)
  if (!nature || nature.increased === nature.decreased) return 1
  if (nature.increased === stat) return 1.1
  if (nature.decreased === stat) return 0.9
  return 1
}
