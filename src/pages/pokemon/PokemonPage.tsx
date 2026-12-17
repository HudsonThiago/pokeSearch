import { useEffect, type CSSProperties, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { BackLink as BaseBackLink } from '@/components/components/BackLink'
import { PageContainer } from '@/components/components/PageContainer'
import { SpinningPokeball } from '@/components/components/SpinningPokeball'
import { Button } from '@/components/ui/button'
import { getTypeColor } from '@/lib/pokemonTypes'
import { EvolutionSection } from './EvolutionSection'
import { MovesSection } from './MovesSection'
import { PokemonHero } from './PokemonHero'
import {
  AbilitiesSection,
  EggGroupsSection,
  EvYieldSection,
  SizeSection,
  StatsSection,
  TypeEffectivenessSection,
} from './PokemonSections'
import { usePokemonDetails } from './usePokemonDetails'

function BackLink() {
  return <BaseBackLink to="/" label="Pokédex" />
}

function SkeletonSection({ titleWidth, children }: { titleWidth: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className={`skeleton h-6 rounded-md ${titleWidth}`} />
      {children}
    </div>
  )
}

/**
 * Mesmo desenho da página carregada: topo, efetividade de tipos, habilidades, peso e altura
 * e stats.
 */
function PokemonPageSkeleton() {
  return (
    <div role="status" aria-label="Loading Pokémon">
      <div className="flex flex-col items-center gap-4" aria-hidden>
        <div className="skeleton h-5 w-16 rounded-md" />
        <div className="flex aspect-square w-60 items-center justify-center sm:w-80">
          <SpinningPokeball className="sm:size-24" />
        </div>
        <div className="flex gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="skeleton size-11 rounded-full" />
          ))}
        </div>
        <div className="skeleton h-9 w-48 rounded-lg" />
        <div className="flex gap-2">
          <div className="skeleton h-7 w-24 rounded-full" />
          <div className="skeleton h-7 w-24 rounded-full" />
        </div>
        <div className="flex w-full max-w-md flex-col items-center gap-2">
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-3/4 rounded" />
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-2xl flex-col gap-8" aria-hidden>
        <SkeletonSection titleWidth="w-48">
          {/* Abas de fraquezas, resistências e imunidades. */}
          <div className="skeleton h-10 rounded-full" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="skeleton h-7 rounded-full" />
            ))}
          </div>
        </SkeletonSection>
        <SkeletonSection titleWidth="w-32">
          <div className="skeleton h-12 rounded-2xl" />
          <div className="skeleton h-12 rounded-2xl" />
        </SkeletonSection>
        <SkeletonSection titleWidth="w-36">
          <div className="grid grid-cols-2 gap-3">
            <div className="skeleton h-[4.5rem] rounded-2xl" />
            <div className="skeleton h-[4.5rem] rounded-2xl" />
          </div>
        </SkeletonSection>
        <SkeletonSection titleWidth="w-24">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="skeleton h-24 rounded-2xl" />
            ))}
          </div>
        </SkeletonSection>
      </div>
    </div>
  )
}

export function PokemonPage() {
  const { nameOrId = '' } = useParams()
  const { data, isLoading, hasError, retry } = usePokemonDetails(nameOrId.toLowerCase())

  // Ao trocar de Pokémon a página começa do topo.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [nameOrId])

  if (hasError) {
    return (
      <PageContainer>
        <BackLink />
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="font-semibold">Could not load this Pokémon.</p>
          <p className="text-sm text-muted-foreground">
            Check the name or number and try again.
          </p>
          <Button variant="outline" onClick={retry}>
            Try again
          </Button>
        </div>
      </PageContainer>
    )
  }

  if (isLoading || !data) {
    return (
      <PageContainer>
        <BackLink />
        <PokemonPageSkeleton />
      </PageContainer>
    )
  }

  const { pokemon, abilities, typeEffectiveness, speciesCount, evolution } = data
  // Cor principal da página: a do primeiro tipo do Pokémon.
  const style = { '--type-color': getTypeColor(pokemon.types[0]) } as CSSProperties

  return (
    <PageContainer style={style}>
      <BackLink />
      {/* A key por espécie recria o topo ao passar para outro Pokémon. */}
      <PokemonHero key={pokemon.speciesId} pokemon={pokemon} speciesCount={speciesCount} />

      <div className="mx-auto mt-12 flex max-w-2xl flex-col gap-8">
        {/* A key volta para a aba Fraquezas ao abrir outro Pokémon. */}
        <TypeEffectivenessSection key={pokemon.name} effectiveness={typeEffectiveness} />
        <AbilitiesSection abilities={abilities} />
        {/* A key fecha o modal e volta para a primeira aba ao abrir outro Pokémon. */}
        <MovesSection key={`moves-${pokemon.name}`} pokemonId={pokemon.id} pokemonName={pokemon.name} />
        <SizeSection height={pokemon.height} weight={pokemon.weight} />
        {pokemon.eggGroups.length > 0 && <EggGroupsSection eggGroups={pokemon.eggGroups} />}
        <EvYieldSection stats={pokemon.stats} />
        <StatsSection stats={pokemon.stats} />
        {evolution && (
          <EvolutionSection chain={evolution} currentSpeciesId={pokemon.speciesId} />
        )}
      </div>
    </PageContainer>
  )
}
