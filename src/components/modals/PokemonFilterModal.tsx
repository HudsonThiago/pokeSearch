import type { ReactNode } from 'react'
import { ChipGroup } from '@/components/inputs/ChipGroup'
import { SearchInput } from '@/components/inputs/SearchInput'
import { SearchSelect } from '@/components/inputs/SearchSelect'
import { useKeyedLoader } from '@/hooks/useKeyedLoader'
import { fetchAbilityOptions } from '@/services/pokemonFilters'
import { ToggleChipGroup } from '@/components/inputs/ToggleChipGroup'
import { eggGroups } from '@/lib/eggGroups'
import {
  emptyFilters,
  evStats,
  filterTypes,
  generations,
  pokemonForms,
  MAX_INTERSECTION_TYPES,
  type PokemonFilters,
  type TypeMode,
} from '@/lib/pokemonFilters'
import { getStatLabel } from '@/lib/pokemonStats'
import { getTypeColor, getTypeIcon, getTypeLabel } from '@/lib/pokemonTypes'
import { FilterModal, FilterSection } from './FilterModal'

const generationOptions = generations.map(({ value, label, region }) => ({
  value,
  label,
  hint: region,
}))

const typeOptions = filterTypes.map((type) => ({
  value: type,
  label: getTypeLabel(type),
  iconUrl: getTypeIcon(type),
  color: getTypeColor(type),
}))

// Interseção é o U de cabeça para baixo.
const typeModeOptions = [
  { value: 'any', label: 'Union', symbol: 'U' },
  {
    value: 'all',
    label: `Intersection (up to ${MAX_INTERSECTION_TYPES} types)`,
    symbol: <span className="inline-block rotate-180">U</span>,
  },
] as const satisfies readonly { value: TypeMode; label: string; symbol: ReactNode }[]

const eggGroupOptions = eggGroups.map(({ name, label }) => ({ value: name, label }))

const evOptions = evStats.map((stat) => ({ value: stat, label: getStatLabel(stat) }))

/**
 * Campo de habilidade. A lista só é baixada quando o modal abre (o conteúdo do modal
 * não é montado fechado) e fica em cache depois.
 */
function AbilityField({
  value,
  onChange,
}: {
  value: string | null
  onChange: (ability: string | null) => void
}) {
  const { data, isLoading, hasError } = useKeyedLoader('abilities', fetchAbilityOptions)

  return (
    <SearchSelect
      value={value}
      onChange={onChange}
      options={data ?? []}
      loading={isLoading}
      placeholder={hasError ? 'Could not load the abilities' : 'Any ability'}
      searchPlaceholder="Search ability"
      emptyMessage="No abilities found."
    />
  )
}

type PokemonFilterModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: PokemonFilters
  onApply: (filters: PokemonFilters) => void
}

export function PokemonFilterModal(props: PokemonFilterModalProps) {
  return (
    <FilterModal
      {...props}
      emptyFilters={emptyFilters}
      description="Refine the Pokédex by name, generation, form, type, ability, egg group and EVs."
    >
      {({ draft, setDraft, update }) => (
        <>
          <FilterSection title="Name">
            <SearchInput
              value={draft.name}
              onChange={(event) => update('name', event.target.value)}
              placeholder="Name or number"
              aria-label="Pokémon name or number"
            />
          </FilterSection>

          <FilterSection title="Generation" hint="Choose one or more.">
            <ToggleChipGroup
              label="Generation"
              multiple
              layout="carousel"
              visibleCount={5}
              mobileVisibleCount={3}
              options={generationOptions}
              value={draft.generations}
              onChange={(value) => update('generations', value)}
            />
          </FilterSection>

          <FilterSection title="Form" hint="Choose one.">
            <ToggleChipGroup
              label="Form"
              layout="grid"
              columns={2}
              options={pokemonForms}
              value={draft.form ? [draft.form] : []}
              onChange={([form]) => update('form', form ?? null)}
            />
          </FilterSection>

          <FilterSection
            title="Types"
            hint="Choose one or more."
            action={
              <ChipGroup
                label="Type combination"
                className="mx-0 overflow-visible px-0 pb-0"
                options={typeModeOptions}
                value={draft.typeMode}
                onChange={(typeMode) =>
                  setDraft((current) => ({
                    ...current,
                    typeMode,
                    // Na interseção ficam só os primeiros tipos escolhidos, até o limite.
                    types:
                      typeMode === 'all'
                        ? current.types.slice(0, MAX_INTERSECTION_TYPES)
                        : current.types,
                  }))
                }
              />
            }
          >
            <ToggleChipGroup
              label="Types"
              multiple
              layout="grid"
              columns={3}
              align="start"
              max={draft.typeMode === 'all' ? MAX_INTERSECTION_TYPES : undefined}
              options={typeOptions}
              value={draft.types}
              onChange={(value) => update('types', value)}
            />
          </FilterSection>

          <FilterSection title="Ability" hint="Pokémon that can have the ability, including as a hidden ability.">
            <AbilityField value={draft.ability} onChange={(ability) => update('ability', ability)} />
          </FilterSection>

          <FilterSection title="Egg group" hint="Choose one or more.">
            <ToggleChipGroup
              label="Egg group"
              multiple
              layout="grid"
              columns={3}
              options={eggGroupOptions}
              value={draft.eggGroups}
              onChange={(value) => update('eggGroups', value)}
            />
          </FilterSection>

          <FilterSection title="EVs" hint="Stats in which the Pokémon gives EVs when defeated.">
            <ToggleChipGroup
              label="EVs"
              multiple
              layout="grid"
              columns={2}
              options={evOptions}
              value={draft.evs}
              onChange={(value) => update('evs', value)}
            />
          </FilterSection>
        </>
      )}
    </FilterModal>
  )
}
