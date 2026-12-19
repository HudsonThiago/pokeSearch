const typeIcons = import.meta.glob<string>('../assets/images/types/*.png', {
  eager: true,
  import: 'default',
})

type PokemonTypeInfo = {
  label: string
  /** Cor predominante do ícone do tipo em assets/images/types. */
  color: string
}

const pokemonTypes: Record<string, PokemonTypeInfo> = {
  normal: { label: 'Normal', color: '#929BA3' },
  fire: { label: 'Fire', color: '#FF983F' },
  water: { label: 'Water', color: '#3393DD' },
  electric: { label: 'Electric', color: '#FBD200' },
  grass: { label: 'Grass', color: '#35C04A' },
  ice: { label: 'Ice', color: '#4BD2C1' },
  fighting: { label: 'Fighting', color: '#E12C6A' },
  poison: { label: 'Poison', color: '#B667CF' },
  ground: { label: 'Ground', color: '#E97333' },
  flying: { label: 'Flying', color: '#8AABE4' },
  psychic: { label: 'Psychic', color: '#FF6676' },
  bug: { label: 'Bug', color: '#84C400' },
  rock: { label: 'Rock', color: '#C9B787' },
  ghost: { label: 'Ghost', color: '#4B6AB3' },
  dragon: { label: 'Dragon', color: '#0070CA' },
  dark: { label: 'Dark', color: '#5B5366' },
  steel: { label: 'Steel', color: '#598FA3' },
  fairy: { label: 'Fairy', color: '#FB8AEC' },
  // Só em golpes dos spin-offs Colosseum e XD; não tem ícone.
  shadow: { label: 'Shadow', color: '#604E82' },
}

const unknownTypeColor = '#737373'

export function getTypeLabel(type: string) {
  return pokemonTypes[type]?.label ?? type
}

export function getTypeColor(type: string | undefined) {
  return (type && pokemonTypes[type]?.color) || unknownTypeColor
}

export function getTypeIcon(type: string): string | undefined {
  return typeIcons[`../assets/images/types/${type}.png`]
}
