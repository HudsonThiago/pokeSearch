import { getEnglishName, pokeApi, type LocalizedName, type NamedApiResource } from './api'

type MoveResponse = {
  name: string
  names: LocalizedName[]
  type: NamedApiResource
  damage_class: NamedApiResource | null
  power: number | null
  accuracy: number | null
  pp: number | null
  effect_chance: number | null
  effect_entries: { short_effect: string; language: NamedApiResource }[]
  flavor_text_entries: { flavor_text: string; language: NamedApiResource }[]
}

export type MoveSummary = {
  /** Slug da PokéAPI. */
  name: string
  /** Nome em inglês (a PokéAPI não tem português). */
  label: string
  type: string
  /** physical, special ou status. */
  damageClass: string | null
  /** Null para golpes sem dano fixo (ex.: status). */
  power: number | null
  /** Null para golpes que nunca erram. */
  accuracy: number | null
  pp: number | null
  /** Texto do jogo mais recente, em inglês (a PokéAPI não tem português). */
  description: string | null
}

/**
 * Descrição do jogo mais recente; sem ela, o efeito resumido (que traz a chance do efeito
 * como "$effect_chance").
 */
function getDescription(move: MoveResponse) {
  const flavor = move.flavor_text_entries.findLast(({ language }) => language.name === 'en')
  if (flavor) return flavor.flavor_text.replace(/\s+/g, ' ').trim()

  const effect = move.effect_entries.find(({ language }) => language.name === 'en')
  return effect?.short_effect.replaceAll('$effect_chance', String(move.effect_chance)) ?? null
}

// Golpes já buscados: o mesmo golpe aparece em vários Pokémon e em várias aberturas do modal.
const moveCache = new Map<string, Promise<MoveSummary>>()

export function fetchMove(name: string) {
  let move = moveCache.get(name)

  if (!move) {
    move = pokeApi.get<MoveResponse>(`/move/${name}`).then(({ data }) => ({
      name: data.name,
      label: getEnglishName(data.names, data.name.replaceAll('-', ' ')),
      type: data.type.name,
      damageClass: data.damage_class?.name ?? null,
      power: data.power,
      accuracy: data.accuracy,
      pp: data.pp,
      description: getDescription(data),
    }))
    // Se falhar, tira do cache para tentar de novo na próxima vez.
    move.catch(() => moveCache.delete(name))
    moveCache.set(name, move)
  }

  return move
}
