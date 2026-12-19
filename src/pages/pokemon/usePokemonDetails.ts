import { useKeyedLoader } from '@/hooks/useKeyedLoader'
import { fetchAbility, type Ability } from '@/services/abilities'
import { fetchEvolutionChain, type EvolutionNode } from '@/services/evolution'
import { fetchPokemonDetails, fetchSpeciesCount, type PokemonDetails } from '@/services/pokemon'
import { fetchTypeEffectiveness, type TypeEffectiveness } from '@/services/types'

export type PokemonPageData = {
  pokemon: PokemonDetails
  abilities: (Ability & { isHidden: boolean })[]
  typeEffectiveness: TypeEffectiveness
  /** Último número da Pokédex, para saber se existe um próximo Pokémon. */
  speciesCount: number | null
  /** Null se a cadeia não carregar: o resto da página continua funcionando. */
  evolution: EvolutionNode | null
}

async function loadPokemonPage(nameOrId: string): Promise<PokemonPageData> {
  const pokemon = await fetchPokemonDetails(nameOrId)
  const [abilities, typeEffectiveness, speciesCount, evolution] = await Promise.all([
    Promise.all(
      pokemon.abilities.map(async ({ name, isHidden }) => ({
        ...(await fetchAbility(name)),
        isHidden,
      })),
    ),
    fetchTypeEffectiveness(pokemon.types),
    // Sem a contagem a página funciona, só não sabe se há um próximo.
    fetchSpeciesCount().catch(() => null),
    pokemon.evolutionChainUrl
      ? fetchEvolutionChain(pokemon.evolutionChainUrl, pokemon).catch(() => null)
      : null,
  ])

  return { pokemon, abilities, typeEffectiveness, speciesCount, evolution }
}

/** Carrega tudo o que a página do Pokémon mostra. Recarrega quando o Pokémon muda. */
export function usePokemonDetails(nameOrId: string) {
  return useKeyedLoader(nameOrId, loadPokemonPage)
}
