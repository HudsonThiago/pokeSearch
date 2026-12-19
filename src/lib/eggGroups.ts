// Egg groups da PokéAPI, com os nomes usados nos jogos em inglês (o slug da API, ex.:
// "humanshape", não é o nome que aparece nos jogos), por isso a lista fica aqui.
export const eggGroups = [
  { name: 'monster', label: 'Monster' },
  { name: 'water1', label: 'Water 1' },
  { name: 'water2', label: 'Water 2' },
  { name: 'water3', label: 'Water 3' },
  { name: 'bug', label: 'Bug' },
  { name: 'flying', label: 'Flying' },
  { name: 'ground', label: 'Field' },
  { name: 'fairy', label: 'Fairy' },
  { name: 'plant', label: 'Grass' },
  { name: 'humanshape', label: 'Human-Like' },
  { name: 'mineral', label: 'Mineral' },
  { name: 'indeterminate', label: 'Amorphous' },
  { name: 'dragon', label: 'Dragon' },
  { name: 'ditto', label: 'Ditto' },
  { name: 'no-eggs', label: 'Undiscovered' },
] as const

export type EggGroupName = (typeof eggGroups)[number]['name']

export function isEggGroupName(value: string | null): value is EggGroupName {
  return eggGroups.some(({ name }) => name === value)
}

export function getEggGroupLabel(name: EggGroupName) {
  return eggGroups.find((group) => group.name === name)?.label ?? name
}
