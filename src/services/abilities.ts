import { getEnglishName, pokeApi, type LocalizedName, type NamedApiResource } from './api'

type AbilityResponse = {
  name: string
  names: LocalizedName[]
  effect_entries: { effect: string; short_effect: string; language: NamedApiResource }[]
  flavor_text_entries: { flavor_text: string; language: NamedApiResource }[]
}

export type Ability = {
  name: string
  /** Descrição do efeito, em inglês (a PokéAPI não tem português). */
  effect: string
}

export async function fetchAbility(name: string): Promise<Ability> {
  const { data } = await pokeApi.get<AbilityResponse>(`/ability/${name}`)
  const effect = data.effect_entries.find(({ language }) => language.name === 'en')
  // Habilidades mais novas não têm efeito descrito: usa o texto mais recente dos jogos.
  const flavorText = data.flavor_text_entries.findLast(({ language }) => language.name === 'en')

  return {
    name: getEnglishName(data.names, data.name.replaceAll('-', ' ')),
    effect: (effect?.effect ?? flavorText?.flavor_text ?? '').replace(/\s+/g, ' ').trim(),
  }
}
