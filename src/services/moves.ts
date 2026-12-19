import { getEnglishName, getResourceId, pokeApi, type LocalizedName, type NamedApiResource } from './api'

type MoveResponse = {
  id: number
  name: string
  names: LocalizedName[]
  type: NamedApiResource
  damage_class: NamedApiResource | null
  power: number | null
  accuracy: number | null
  pp: number | null
  priority: number
  generation: NamedApiResource
  effect_chance: number | null
  effect_entries: { short_effect: string; language: NamedApiResource }[]
  flavor_text_entries: { flavor_text: string; language: NamedApiResource }[]
}

export type MoveSummary = {
  id: number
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
  /** Acima de 0 age antes dos outros golpes; abaixo, depois. */
  priority: number
  /** Número da geração em que o golpe apareceu. */
  generation: number
  /** Texto do jogo mais recente, em inglês (a PokéAPI não tem português). */
  description: string | null
}

/** Nos jogos em que o golpe foi removido, o texto é só este aviso. */
const REMOVED_MOVE_TEXT = /^This move can.t be used/

/**
 * Descrição do jogo mais recente que tem o golpe; sem ela, o efeito resumido (que traz a chance do efeito
 * como "$effect_chance").
 */
function getDescription(move: MoveResponse) {
  const flavor = move.flavor_text_entries.findLast(
    ({ language, flavor_text }) => language.name === 'en' && !REMOVED_MOVE_TEXT.test(flavor_text),
  )
  // Os textos antigos separam palavras no fim da linha com um hífen invisível (\u00ad).
  if (flavor) return flavor.flavor_text.replace(/\u00ad\s*/g, '').replace(/\s+/g, ' ').trim()

  const effect = move.effect_entries.find(({ language }) => language.name === 'en')
  return effect?.short_effect.replaceAll('$effect_chance', String(move.effect_chance)) ?? null
}

// Golpes já buscados: o mesmo golpe aparece em vários Pokémon e em várias aberturas do modal.
const moveCache = new Map<string, Promise<MoveSummary>>()

export function fetchMove(name: string) {
  let move = moveCache.get(name)

  if (!move) {
    move = pokeApi.get<MoveResponse>(`/move/${name}`).then(({ data }) => ({
      id: data.id,
      name: data.name,
      label: getEnglishName(data.names, data.name.replaceAll('-', ' ')),
      type: data.type.name,
      damageClass: data.damage_class?.name ?? null,
      power: data.power,
      accuracy: data.accuracy,
      pp: data.pp,
      priority: data.priority,
      generation: getResourceId(data.generation),
      description: getDescription(data),
    }))
    // Se falhar, tira do cache para tentar de novo na próxima vez.
    move.catch(() => moveCache.delete(name))
    moveCache.set(name, move)
  }

  return move
}
