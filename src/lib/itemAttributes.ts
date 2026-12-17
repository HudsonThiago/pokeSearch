// Atributos de item da PokéAPI, com um nome legível em inglês (o slug da API é técnico).
const attributeLabels: Record<string, string> = {
  countable: 'Stackable in the bag',
  consumable: 'Consumed when used',
  'usable-overworld': 'Usable outside battle',
  'usable-in-battle': 'Usable in battle',
  holdable: 'Can be held',
  'holdable-passive': 'Passive effect when held',
  'holdable-active': 'Active effect when held',
  underground: 'Found in the Underground',
}

export function getItemAttributeLabel(attribute: string) {
  return attributeLabels[attribute] ?? attribute.replaceAll('-', ' ')
}

/** Nomes dos atributos conhecidos, na ordem acima. */
export const itemAttributeNames = Object.keys(attributeLabels)
