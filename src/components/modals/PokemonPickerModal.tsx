import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Heart, Loader2 } from 'lucide-react'
import { tv } from 'tailwind-variants'
import { TypeBadge } from '@/components/components/TypeBadge'
import { SearchInput } from '@/components/inputs/SearchInput'
import { Select, type SelectOption } from '@/components/inputs/Select'
import { SegmentedTabs, type SegmentedTab } from '@/components/inputs/SegmentedTabs'
import { Button } from '@/components/ui/button'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useFavorites } from '@/hooks/useFavorites'
import { usePaginatedList } from '@/hooks/usePaginatedList'
import { emptyFilters, filterTypes, generations } from '@/lib/pokemonFilters'
import { formatPokemonNumber } from '@/lib/pokemonStats'
import { getTypeColor, getTypeIcon, getTypeLabel } from '@/lib/pokemonTypes'
import { createPokemonListFetcher, fetchPokemon, type PokemonSummary } from '@/services/pokemon'
import { createFilteredPokemonListFetcher } from '@/services/pokemonFilters'
import { Modal } from './Modal'

const picker = tv({
  slots: {
    toolbar: 'flex flex-col gap-3',
    // No mobile a busca fica em cima e os filtros de tipo e geração lado a lado embaixo; a
    // partir de sm tudo numa linha. Os campos cabem "Electric" ou "VIII · Galar" com o botão
    // de limpar.
    filters: 'grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_10.5rem_10.5rem]',
    search: 'col-span-2 sm:col-span-1',
    // Ícone do tipo nas opções. No mobile, dentro do campo (o gatilho é um <button>) ele
    // some para o nome caber junto do botão de limpar; na lista de opções ele continua.
    typeIcon: 'size-5 shrink-0 rounded-full max-sm:in-[button]:hidden',
    grid: 'grid grid-cols-2 gap-3 py-1 pr-2.5 sm:grid-cols-4',
    // Mesmo degradê com a cor do primeiro tipo usado nas vagas do time.
    tile: 'group relative flex aspect-[4/5] cursor-pointer flex-col items-center justify-end gap-1 overflow-hidden rounded-xl bg-white bg-linear-to-b from-(--type-color)/50 to-white to-85% p-2 shadow-xs ring-1 ring-black/5 transition outline-none hover:-translate-y-0.5 hover:shadow-md hover:ring-(--type-color) focus-visible:ring-3 focus-visible:ring-ring/50',
    tileNumber: 'absolute top-1.5 right-2 text-[11px] font-bold text-black/50',
    tileImage: 'min-h-0 w-full flex-1 object-contain drop-shadow-md transition group-hover:scale-105',
    tileName: 'w-full truncate text-center text-sm font-semibold capitalize',
    tileTypes: 'flex gap-0.5',
    skeleton: 'skeleton aspect-[4/5] rounded-xl',
    status: 'flex flex-col items-center gap-2 py-6 text-center text-sm text-muted-foreground',
  },
})

type Tab = 'all' | 'favorites'

/** Opções do filtro de tipo, com o ícone de cada um, em ordem alfabética. */
const typeOptions: SelectOption[] = [...filterTypes]
  .sort((a, b) => getTypeLabel(a).localeCompare(getTypeLabel(b), 'en'))
  .map((type) => {
    const iconUrl = getTypeIcon(type)
    return {
      value: type,
      textValue: getTypeLabel(type),
      label: (
        <>
          {iconUrl && <img src={iconUrl} alt="" className={picker().typeIcon()} />}
          {getTypeLabel(type)}
        </>
      ),
    }
  })

const generationOptions: SelectOption[] = generations.map(({ value, label, region }) => ({
  value,
  textValue: region,
  label: `${label} · ${region}`,
}))

/**
 * Último número da Pokédex nacional de cada geração (I a IX). Os favoritos já carregados não
 * trazem a geração, então ela sai do número da espécie (formas regionais contam pela espécie,
 * como no filtro da Pokédex).
 */
const lastSpeciesByGeneration = [151, 251, 386, 493, 649, 721, 809, 905, 1025]

function getGeneration(speciesId: number) {
  const index = lastSpeciesByGeneration.findIndex((last) => speciesId <= last)
  return String(index === -1 ? lastSpeciesByGeneration.length : index + 1)
}

/** Filtros do modal além da busca por nome. */
type PickerFilters = {
  type?: string
  generation?: string
}

function matchesPickerFilters(pokemon: PokemonSummary, { type, generation }: PickerFilters) {
  if (type && !pokemon.types.includes(type)) return false
  if (generation && getGeneration(pokemon.speciesId) !== generation) return false
  return true
}

/** Mensagem de lista vazia, ex.: No Fire Pokémon from Kanto found for "char". */
function getEmptyMessage(kind: 'Pokémon' | 'favorites', term: string, filters: PickerFilters) {
  const region = generations.find(({ value }) => value === filters.generation)?.region
  const subject = [filters.type && getTypeLabel(filters.type), kind, region && `from ${region}`]
    .filter(Boolean)
    .join(' ')
  return term ? `No ${subject} found for "${term}".` : `No ${subject} found.`
}

function PokemonTile({
  pokemon,
  onSelect,
}: {
  pokemon: PokemonSummary
  onSelect: (pokemon: PokemonSummary) => void
}) {
  const styles = picker()
  const name = pokemon.name.replaceAll('-', ' ')
  const style = { '--type-color': getTypeColor(pokemon.types[0]) } as CSSProperties

  return (
    <li>
      <button
        type="button"
        className={styles.tile({ className: 'w-full' })}
        style={style}
        onClick={() => onSelect(pokemon)}
        aria-label={`Choose ${name}`}
      >
        <span className={styles.tileNumber()}>{formatPokemonNumber(pokemon.speciesId)}</span>
        {pokemon.imageUrl && (
          <img src={pokemon.imageUrl} alt="" loading="lazy" className={styles.tileImage()} />
        )}
        <span className={styles.tileName()} title={name}>
          {name}
        </span>
        <span className={styles.tileTypes()}>
          {pokemon.types.map((type) => (
            <TypeBadge key={type} type={type} appearance="icon" size="sm" />
          ))}
        </span>
      </button>
    </li>
  )
}

function SkeletonTiles({ count }: { count: number }) {
  const styles = picker()
  return Array.from({ length: count }, (_, index) => (
    <li key={`skeleton-${index}`} aria-hidden className={styles.skeleton()} />
  ))
}

/** Todos os Pokémon (ou os encontrados na busca e nos filtros), carregando mais ao chegar no fim. */
function AllPokemonList({
  term,
  filters,
  onSelect,
}: {
  term: string
  filters: PickerFilters
  onSelect: (pokemon: PokemonSummary) => void
}) {
  const styles = picker()
  // A lista é recriada (key) a cada busca ou filtro, então a função de página é montada uma
  // vez só. Com filtro, usa o mesmo da Pokédex (que também busca pelo nome).
  const [fetchPage] = useState(() => {
    const { type, generation } = filters
    if (!type && !generation) return createPokemonListFetcher(term)
    return createFilteredPokemonListFetcher({
      ...emptyFilters,
      name: term,
      types: type ? [type] : [],
      generations: generation ? [generation] : [],
    })
  })
  const { items, isLoading, hasError, hasMore, loadMore } = usePaginatedList(fetchPage)
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!hasMore || hasError || !sentinel) return

    // Recriado a cada nova página: se o fim ainda estiver visível, carrega a próxima.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadMore()
    })
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, hasError, loadMore, items.length])

  const isFirstLoad = isLoading && items.length === 0
  const isEmpty = !isLoading && !hasError && !hasMore && items.length === 0

  return (
    <>
      <ul className={styles.grid()} aria-label="Pokémon" aria-busy={isLoading}>
        {items.map((pokemon) => (
          <PokemonTile key={pokemon.id} pokemon={pokemon} onSelect={onSelect} />
        ))}
        {isFirstLoad && <SkeletonTiles count={12} />}
      </ul>

      <div ref={sentinelRef} className={styles.status()}>
        {hasError && (
          <>
            <p className="text-destructive">Could not load the Pokémon.</p>
            <Button variant="outline" onClick={loadMore}>
              Try again
            </Button>
          </>
        )}
        {isLoading && !isFirstLoad && <Loader2 className="animate-spin" aria-label="Loading" />}
        {isEmpty && <p>{getEmptyMessage('Pokémon', term, filters)}</p>}
      </div>
    </>
  )
}

// Favoritos já buscados, compartilhados entre as aberturas do modal.
const favoriteCache = new Map<number, Promise<PokemonSummary | null>>()

function fetchFavorite(id: number) {
  let pokemon = favoriteCache.get(id)
  if (!pokemon) {
    // Um favorito que falhar some da lista em vez de travar as outras.
    pokemon = fetchPokemon(id).catch(() => {
      favoriteCache.delete(id)
      return null
    })
    favoriteCache.set(id, pokemon)
  }
  return pokemon
}

function useFavoritePokemon(ids: number[]) {
  const [loaded, setLoaded] = useState<{ ids: number[]; pokemons: PokemonSummary[] } | null>(null)

  useEffect(() => {
    let isCurrent = true
    Promise.all(ids.map(fetchFavorite)).then((pokemons) => {
      if (isCurrent) setLoaded({ ids, pokemons: pokemons.filter((pokemon) => pokemon !== null) })
    })
    return () => {
      isCurrent = false
    }
  }, [ids])

  // Enquanto a lista nova de favoritos não carrega, o resultado anterior não vale.
  return loaded?.ids === ids ? loaded.pokemons : null
}

/** "Mr. Mime" e "mr-mime" viram "mrmime". */
function normalize(text: string) {
  return text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

function matchesTerm(pokemon: PokemonSummary, term: string) {
  const query = normalize(term)
  if (!query) return true
  if (/^#?\d+$/.test(term.trim())) return pokemon.speciesId === Number(term.trim().replace('#', ''))
  return normalize(pokemon.name).includes(query)
}

function FavoritePokemonList({
  term,
  filters,
  onSelect,
}: {
  term: string
  filters: PickerFilters
  onSelect: (pokemon: PokemonSummary) => void
}) {
  const styles = picker()
  const favoriteIds = useFavorites()
  const pokemons = useFavoritePokemon(favoriteIds)

  if (favoriteIds.length === 0) {
    return (
      <div className={styles.status()}>
        <Heart className="size-8 text-black/20" />
        <p className="font-semibold text-foreground">You have not favorited any Pokémon yet.</p>
        <p>Favorite a Pokémon on its page to see it here.</p>
      </div>
    )
  }

  if (!pokemons) {
    return (
      <ul className={styles.grid()} aria-busy>
        <SkeletonTiles count={Math.min(favoriteIds.length, 12)} />
      </ul>
    )
  }

  const results = pokemons.filter(
    (pokemon) => matchesTerm(pokemon, term) && matchesPickerFilters(pokemon, filters),
  )

  if (results.length === 0) {
    return (
      <div className={styles.status()}>
        <p>{getEmptyMessage('favorites', term, filters)}</p>
      </div>
    )
  }

  return (
    <ul className={styles.grid()} aria-label="Favorite Pokémon">
      {results.map((pokemon) => (
        <PokemonTile key={pokemon.id} pokemon={pokemon} onSelect={onSelect} />
      ))}
    </ul>
  )
}

type PokemonPickerModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (pokemon: PokemonSummary) => void
  title?: string
  description?: string
}

/** Lista de Pokémon para escolher, com busca, filtros de tipo e geração e as abas "Todos" e "Favoritos". */
export function PokemonPickerModal({
  open,
  onOpenChange,
  onSelect,
  title = 'Choose Pokémon',
  description = 'Search by name or number, filter by type or generation and choose a Pokémon for the team.',
}: PokemonPickerModalProps) {
  const styles = picker()
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')
  const [type, setType] = useState<string>()
  const [generation, setGeneration] = useState<string>()
  const filters: PickerFilters = { type, generation }
  const term = useDebouncedValue(query.trim())
  const favoriteCount = useFavorites().length

  function handleOpenChange(nextOpen: boolean) {
    // A próxima abertura começa do zero.
    if (!nextOpen) {
      setQuery('')
      setType(undefined)
      setGeneration(undefined)
    }
    onOpenChange(nextOpen)
  }

  function handleSelect(pokemon: PokemonSummary) {
    onSelect(pokemon)
    handleOpenChange(false)
  }

  const tabs: SegmentedTab<Tab>[] = [
    { value: 'all', label: 'All' },
    { value: 'favorites', label: 'Favorites', icon: <Heart />, count: favoriteCount },
  ]

  const toolbar = (
    <div className={styles.toolbar()}>
      <div className={styles.filters()}>
        <SearchInput
          className={styles.search()}
          autoFocus
          placeholder="Name or number"
          aria-label="Search Pokémon"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Select
          aria-label="Filter by type"
          placeholder="Type"
          value={type}
          onChange={setType}
          options={typeOptions}
          clearable
        />
        <Select
          aria-label="Filter by generation"
          placeholder="Generation"
          value={generation}
          onChange={setGeneration}
          options={generationOptions}
          clearable
        />
      </div>
      <SegmentedTabs label="Pokémon list" tabs={tabs} value={tab} onChange={setTab} />
    </div>
  )

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      description={description}
      toolbar={toolbar}
      size="lg"
    >
      <div role="tabpanel">
        {tab === 'all' ? (
          // A key recria a lista do zero a cada busca ou filtro.
          <AllPokemonList
            key={`${term}|${type}|${generation}`}
            term={term}
            filters={filters}
            onSelect={handleSelect}
          />
        ) : (
          <FavoritePokemonList term={term} filters={filters} onSelect={handleSelect} />
        )}
      </div>
    </Modal>
  )
}
