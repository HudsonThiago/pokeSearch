import { pokeApi, type NamedApiResource } from './api'

type TypeResponse = {
  damage_relations: {
    double_damage_from: NamedApiResource[]
    half_damage_from: NamedApiResource[]
    no_damage_from: NamedApiResource[]
  }
}

/** Um tipo de ataque e quanto o dano dele é multiplicado contra o Pokémon. */
export type TypeMatchup = {
  type: string
  /** 4 ou 2 (fraqueza), 0,5 ou 0,25 (resistência) e 0 (imunidade). */
  multiplier: number
}

/** Como cada tipo de ataque afeta um Pokémon; tipos com dano normal (1×) ficam de fora. */
export type TypeEffectiveness = {
  /** Do maior para o menor (4× antes de 2×). */
  weaknesses: TypeMatchup[]
  /** Da mais forte para a mais fraca (0,25× antes de 0,5×). */
  resistances: TypeMatchup[]
  immunities: TypeMatchup[]
}

// Multiplicador de dano recebido por tipo de ataque, para cada tipo defensor.
const damageTakenByType = new Map<string, Promise<Map<string, number>>>()

function fetchDamageTaken(type: string) {
  let damageTaken = damageTakenByType.get(type)

  if (!damageTaken) {
    damageTaken = pokeApi.get<TypeResponse>(`/type/${type}`).then(({ data }) => {
      const relations = data.damage_relations
      return new Map([
        ...relations.double_damage_from.map(({ name }) => [name, 2] as const),
        ...relations.half_damage_from.map(({ name }) => [name, 0.5] as const),
        ...relations.no_damage_from.map(({ name }) => [name, 0] as const),
      ])
    })
    damageTaken.catch(() => damageTakenByType.delete(type))
    damageTakenByType.set(type, damageTaken)
  }

  return damageTaken
}

/** Fraquezas, resistências e imunidades de um Pokémon com esses tipos. */
export async function fetchTypeEffectiveness(types: string[]): Promise<TypeEffectiveness> {
  const damageTakenList = await Promise.all(types.map(fetchDamageTaken))
  const attackingTypes = new Set(damageTakenList.flatMap((damageTaken) => [...damageTaken.keys()]))

  const matchups = [...attackingTypes].map((type) => ({
    type,
    // Com dois tipos os multiplicadores se combinam (2 × 2 = 4, 2 × 0,5 = 1, 2 × 0 = 0...).
    multiplier: damageTakenList.reduce((total, damageTaken) => total * (damageTaken.get(type) ?? 1), 1),
  }))

  return {
    weaknesses: matchups.filter(({ multiplier }) => multiplier > 1).sort((a, b) => b.multiplier - a.multiplier),
    resistances: matchups
      .filter(({ multiplier }) => multiplier > 0 && multiplier < 1)
      .sort((a, b) => a.multiplier - b.multiplier),
    immunities: matchups.filter(({ multiplier }) => multiplier === 0),
  }
}
