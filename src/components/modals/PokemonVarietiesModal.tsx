import { useEffect, useState } from 'react'
import { CollectionCard, CollectionCardSkeleton } from '@/components/components/CollectionCard'
import { TypeBadge } from '@/components/components/TypeBadge'
import { getTypeColor } from '@/lib/pokemonTypes'
import { fetchPokemon, type PokemonSummary, type PokemonVariety } from '@/services/pokemon'
import { Modal } from './Modal'

/** Busca tipos e imagem de cada forma quando o modal abre. */
function useVarietySummaries(varieties: PokemonVariety[], isOpen: boolean) {
  const [summaries, setSummaries] = useState<Map<string, PokemonSummary | null> | null>(null)
  const shouldLoad = isOpen && summaries === null

  useEffect(() => {
    if (!shouldLoad) return
    let isCurrent = true

    Promise.all(
      varieties.map(async (variety) => {
        // Se uma forma falhar, ela aparece sem tipos em vez de travar o modal.
        const summary = await fetchPokemon(variety.name).catch(() => null)
        return [variety.name, summary] as const
      }),
    ).then((entries) => {
      if (isCurrent) setSummaries(new Map(entries))
    })

    return () => {
      isCurrent = false
    }
  }, [shouldLoad, varieties])

  return summaries
}

type PokemonVarietiesModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  varieties: PokemonVariety[]
  /** Forma que está sendo exibida. */
  currentName: string
  /** Número da Pokédex, igual para todas as formas. */
  speciesId: number
}

export function PokemonVarietiesModal({
  open,
  onOpenChange,
  varieties,
  currentName,
  speciesId,
}: PokemonVarietiesModalProps) {
  const summaries = useVarietySummaries(varieties, open)
  const speciesName = varieties.find(({ isDefault }) => isDefault)?.name ?? currentName

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Varieties"
      description={`Choose a form of ${speciesName.replaceAll('-', ' ')}.`}
    >
      {/* O mesmo card da listagem de Pokémon no mobile, uma forma por linha. */}
      <ul className="flex flex-col gap-3 py-1">
        {varieties.map((variety) => {
          if (!summaries) {
            return (
              <li key={variety.name}>
                <CollectionCardSkeleton layout="mobile" mobileShape="rectangle" />
              </li>
            )
          }

          const summary = summaries.get(variety.name)
          const types = summary?.types ?? []
          const isCurrent = variety.name === currentName
          const color = getTypeColor(types[0])

          return (
            <li key={variety.name} aria-current={isCurrent}>
              <CollectionCard
                layout="mobile"
                mobileShape="rectangle"
                name={variety.name.replaceAll('-', ' ')}
                id={speciesId}
                imageUrl={summary?.imageUrl ?? variety.imageUrl}
                color={color}
                // A forma atual fica com o fundo do card na cor do tipo.
                highlighted={isCurrent}
                to={`/pokemon/${variety.name}`}
                onClick={() => onOpenChange(false)}
                mobileBadges={types.map((type) => (
                  <TypeBadge key={type} type={type} size="sm" />
                ))}
              />
            </li>
          )
        })}
      </ul>
    </Modal>
  )
}
