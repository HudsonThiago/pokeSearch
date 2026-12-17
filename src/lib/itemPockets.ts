type ItemPocketInfo = {
  label: string
  color: string
}

// Bolsos da mochila na PokéAPI. As cores reaproveitam a paleta dos tipos.
const itemPockets: Record<string, ItemPocketInfo> = {
  misc: { label: 'Misc', color: '#929BA3' },
  medicine: { label: 'Medicine', color: '#35C04A' },
  pokeballs: { label: 'Poké Balls', color: '#E12C6A' },
  machines: { label: 'Machines', color: '#598FA3' },
  berries: { label: 'Berries', color: '#84C400' },
  mail: { label: 'Mail', color: '#8AABE4' },
  battle: { label: 'Battle', color: '#FF983F' },
  key: { label: 'Key items', color: '#FBD200' },
}

const unknownPocket: ItemPocketInfo = { label: 'Other', color: '#737373' }

export function getItemPocket(pocket: string) {
  return itemPockets[pocket] ?? unknownPocket
}

/** Nomes dos bolsos, na ordem da mochila. */
export const itemPocketNames = Object.keys(itemPockets)
