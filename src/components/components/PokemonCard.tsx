import { getTypeColor } from '@/lib/pokemonTypes'
import type { PokemonSummary } from '@/services/pokemon'
import { CollectionCard } from './CollectionCard'
import { TypeBadge } from './TypeBadge'

type PokemonCardProps = {
  pokemon: PokemonSummary
  className?: string
}

export function PokemonCard({ pokemon, className }: PokemonCardProps) {
  return (
    <CollectionCard
      className={className}
      name={pokemon.name.replaceAll('-', ' ')}
      id={pokemon.speciesId}
      imageUrl={pokemon.imageUrl}
      to={`/pokemon/${pokemon.id}`}
      color={getTypeColor(pokemon.types[0])}
      desktopBadges={pokemon.types.map((type) => (
        <TypeBadge key={type} type={type} appearance="icon" size="md" />
      ))}
      mobileBadges={pokemon.types.map((type) => (
        <TypeBadge key={type} type={type} size="sm" />
      ))}
    />
  )
}
