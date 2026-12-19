import { SearchInput } from '@/components/inputs/SearchInput'
import { ToggleChipGroup } from '@/components/inputs/ToggleChipGroup'
import { damageClasses } from '@/lib/damageClasses'
import {
  emptyMoveFilters,
  moveMachineKinds,
  movePowerRanges,
  movePriorities,
  type MoveFilters,
} from '@/lib/moveFilters'
import { filterTypes, generations } from '@/lib/pokemonFilters'
import { getTypeColor, getTypeIcon, getTypeLabel } from '@/lib/pokemonTypes'
import { FilterModal, FilterSection } from './FilterModal'

const typeOptions = filterTypes.map((type) => ({
  value: type as string,
  label: getTypeLabel(type),
  iconUrl: getTypeIcon(type),
  color: getTypeColor(type),
}))

const categoryOptions = Object.entries(damageClasses).map(([value, { label, color }]) => ({
  value,
  label,
  color,
}))

const generationOptions = generations.map(({ value, label, region }) => ({
  value: value as string,
  label,
  hint: region,
}))

type MoveFilterModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: MoveFilters
  onApply: (filters: MoveFilters) => void
}

export function MoveFilterModal(props: MoveFilterModalProps) {
  return (
    <FilterModal
      {...props}
      emptyFilters={emptyMoveFilters}
      description="Refine moves by name, type, category, power, machine, generation and priority."
    >
      {({ draft, update }) => (
        <>
          <FilterSection title="Name">
            <SearchInput
              value={draft.name}
              onChange={(event) => update('name', event.target.value)}
              placeholder="Move name"
              aria-label="Move name"
            />
          </FilterSection>

          <FilterSection title="Type" hint="Choose one or more.">
            <ToggleChipGroup
              label="Type"
              multiple
              layout="grid"
              columns={3}
              align="start"
              options={typeOptions}
              value={draft.types}
              onChange={(value) => update('types', value)}
            />
          </FilterSection>

          <FilterSection title="Category" hint="Choose one or more.">
            <ToggleChipGroup
              label="Category"
              multiple
              layout="grid"
              columns={3}
              options={categoryOptions}
              value={draft.categories}
              onChange={(value) => update('categories', value)}
            />
          </FilterSection>

          <FilterSection title="Power" hint="Choose one or more.">
            <ToggleChipGroup<string>
              label="Power"
              multiple
              layout="grid"
              columns={3}
              options={movePowerRanges}
              value={draft.powers}
              onChange={(value) => update('powers', value)}
            />
          </FilterSection>

          <FilterSection title="Machine" hint="Moves taught by a machine in any game.">
            <ToggleChipGroup<string>
              label="Machine"
              multiple
              layout="grid"
              columns={2}
              options={moveMachineKinds}
              value={draft.machines}
              onChange={(value) => update('machines', value)}
            />
          </FilterSection>

          <FilterSection title="Generation" hint="Generation in which the move was introduced.">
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

          <FilterSection title="Priority" hint="Whether the move ignores the Speed order.">
            <ToggleChipGroup<string>
              label="Priority"
              multiple
              layout="grid"
              columns={3}
              options={movePriorities}
              value={draft.priorities}
              onChange={(value) => update('priorities', value)}
            />
          </FilterSection>
        </>
      )}
    </FilterModal>
  )
}
