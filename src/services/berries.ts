import { pokeApi, type NamedApiResource } from './api'

// Berries novas (ex.: Hopo, Roseli) vêm sem dados: zeros e nulls.
type BerryResponse = {
  growth_time: number | null
  max_harvest: number | null
  natural_gift_power: number | null
  natural_gift_type: NamedApiResource | null
  size: number | null
  smoothness: number | null
  soil_dryness: number | null
  firmness: NamedApiResource | null
  flavors: { potency: number; flavor: NamedApiResource }[]
}

export type BerryFlavor = {
  /** spicy, dry, sweet, bitter ou sour. */
  name: string
  potency: number
}

/** Valores sem dados (0 ou null) ficam null. */
export type BerryDetails = {
  /** Tempo de cada um dos 4 estágios de crescimento da árvore, em horas. */
  growthTime: number | null
  maxHarvest: number | null
  naturalGiftPower: number | null
  /** Tipo do golpe Natural Gift. Algumas berries (ex.: Hopo) não têm. */
  naturalGiftType: string | null
  /** Em milímetros. */
  size: number | null
  smoothness: number | null
  /** Quanto a berry seca o solo por hora. */
  soilDryness: number | null
  firmness: string | null
  flavors: BerryFlavor[]
}

/**
 * Dados de berry de um item. A PokéAPI liga as berries aos itens pelo nome: o item
 * "cheri-berry" é a berry "cheri". Itens que não são berries devolvem null.
 */
export async function fetchBerryForItem(itemSlug: string): Promise<BerryDetails | null> {
  if (!itemSlug.endsWith('-berry')) return null

  const { data } = await pokeApi.get<BerryResponse>(`/berry/${itemSlug.replace(/-berry$/, '')}`)

  return {
    growthTime: data.growth_time || null,
    maxHarvest: data.max_harvest || null,
    naturalGiftPower: data.natural_gift_power || null,
    naturalGiftType: data.natural_gift_type?.name ?? null,
    size: data.size || null,
    smoothness: data.smoothness || null,
    soilDryness: data.soil_dryness || null,
    firmness: data.firmness?.name ?? null,
    flavors: data.flavors.map(({ flavor, potency }) => ({ name: flavor.name, potency })),
  }
}
