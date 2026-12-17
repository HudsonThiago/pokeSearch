import { SearchInput } from '@/components/inputs/SearchInput'
import { ToggleChipGroup } from '@/components/inputs/ToggleChipGroup'
import { getItemAttributeLabel, itemAttributeNames } from '@/lib/itemAttributes'
import { emptyItemFilters, getCategoriesOfPockets, type ItemFilters } from '@/lib/itemFilters'
import { getItemPocket, itemPocketNames } from '@/lib/itemPockets'
import { FilterModal, FilterSection } from './FilterModal'

const pocketOptions = itemPocketNames.map((pocket) => ({
  value: pocket,
  label: getItemPocket(pocket).label,
  color: getItemPocket(pocket).color,
}))

const attributeOptions = itemAttributeNames.map((attribute) => ({
  value: attribute,
  label: getItemAttributeLabel(attribute),
}))

type ItemFilterModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: ItemFilters
  onApply: (filters: ItemFilters) => void
}

export function ItemFilterModal(props: ItemFilterModalProps) {
  return (
    <FilterModal
      {...props}
      emptyFilters={emptyItemFilters}
      description="Refine items by name, bag pocket, category and attributes."
    >
      {({ draft, setDraft, update }) => {
        const categoryOptions = getCategoriesOfPockets(draft.pockets).map(({ name, label }) => ({
          value: name,
          label,
        }))

        return (
          <>
            <FilterSection title="Name">
              <SearchInput
                value={draft.name}
                onChange={(event) => update('name', event.target.value)}
                placeholder="Name or number"
                aria-label="Item name or number"
              />
            </FilterSection>

            <FilterSection title="Pocket" hint="Choose one or more.">
              <ToggleChipGroup
                label="Pocket"
                multiple
                layout="grid"
                columns={2}
                options={pocketOptions}
                value={draft.pockets}
                onChange={(pockets) =>
                  setDraft((current) => {
                    // Categorias de um bolso desmarcado saem junto com ele.
                    const allowed = getCategoriesOfPockets(pockets).map(({ name }) => name)
                    return {
                      ...current,
                      pockets,
                      categories: current.categories.filter((category) =>
                        allowed.some((name) => name === category),
                      ),
                    }
                  })
                }
              />
            </FilterSection>

            <FilterSection
              title="Category"
              hint={
                categoryOptions.length
                  ? 'Choose one or more, from the selected pockets.'
                  : 'Choose a pocket to see its categories.'
              }
            >
              {categoryOptions.length > 0 && (
                <ToggleChipGroup
                  label="Category"
                  multiple
                  layout="grid"
                  columns={2}
                  options={categoryOptions}
                  value={draft.categories}
                  onChange={(value) => update('categories', value)}
                />
              )}
            </FilterSection>

            <FilterSection title="Attributes" hint="The item must have all of the selected ones.">
              <ToggleChipGroup
                label="Attributes"
                multiple
                layout="grid"
                columns={2}
                options={attributeOptions}
                value={draft.attributes}
                onChange={(value) => update('attributes', value)}
              />
            </FilterSection>
          </>
        )
      }}
    </FilterModal>
  )
}
