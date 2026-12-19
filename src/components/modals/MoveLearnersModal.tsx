import { memo, useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { tv } from 'tailwind-variants'
import { TypeBadge } from '@/components/components/TypeBadge'
import { CarouselTabs } from '@/components/inputs/CarouselTabs'
import { SearchInput } from '@/components/inputs/SearchInput'
import type { SegmentedTab } from '@/components/inputs/SegmentedTabs'
import { Select, type SelectOption } from '@/components/inputs/Select'
import { getTypeSelectOptions } from '@/components/inputs/typeSelectOptions'
import { Button } from '@/components/ui/button'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useKeyedLoader } from '@/hooks/useKeyedLoader'
import {
  formatMoveLevel,
  getMoveMethodTab,
  getOtherMethodLabel,
  moveMethodLabels,
  moveMethodTabs,
  type MoveMethodTab,
} from '@/lib/moveMethods'
import { formatPokemonNumber } from '@/lib/pokemonStats'
import { getTypeColor } from '@/lib/pokemonTypes'
import { fetchMoveLearners, type MoveLearner } from '@/services/moveLearners'
import { Modal } from './Modal'

const learnersModal = tv({
  slots: {
    tabsSkeleton: 'skeleton h-10 shrink-0 rounded-full',
    // Busca em cima no mobile, com os dois campos lado a lado embaixo; numa linha só a
    // partir de sm.
    filters: '-mt-1 grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_10.5rem_10.5rem]',
    search: 'col-span-2 sm:col-span-1',
    message: 'flex flex-col items-center gap-3 py-8 text-center text-sm text-muted-foreground',
    list: 'flex flex-col gap-1 py-1',
    // A lista pode passar de mil Pokémon: o navegador só desenha os que estão perto da tela.
    // O p-0.5 deixa espaço para a sombra, que o content-visibility recorta.
    item: 'p-0.5 [contain-intrinsic-size:auto_4.25rem] [content-visibility:auto]',
    // Degradê da esquerda para a direita com a cor do tipo, como no modal de golpes.
    row: 'flex h-16 items-center gap-3 rounded-2xl bg-white bg-linear-to-r from-(--type-color)/35 to-white to-60% pr-4 pl-2 shadow-xs transition outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50',
    rowSkeleton: 'skeleton m-0.5 h-16 shrink-0 rounded-2xl',
    image: 'size-14 shrink-0 object-contain [image-rendering:pixelated]',
    texts: 'min-w-0 flex-1',
    // Até duas linhas: no mobile os nomes das formas (ex.: Venusaur Mega) não cabem em uma.
    name: 'line-clamp-2 text-sm leading-tight font-semibold capitalize',
    number: 'block text-xs font-bold text-black/50',
    types: 'flex shrink-0 gap-0.5',
    method:
      'min-w-14 shrink-0 rounded-full bg-black/5 px-2.5 py-1 text-center text-xs font-bold text-black/70 max-sm:max-w-28',
  },
})

const styles = learnersModal()

type SortOrder = 'name' | 'level'

const nameSortOption: SelectOption = { value: 'name', label: 'Name' }
const levelSortOption: SelectOption = { value: 'level', label: 'Level' }

const emptyMessages: Record<MoveMethodTab, string> = {
  'level-up': 'No Pokémon learns this move by level up.',
  machine: 'No Pokémon learns this move from a TM.',
  egg: 'No Pokémon learns this move by breeding.',
  tutor: 'No Pokémon learns this move from a tutor.',
  other: 'No Pokémon learns this move in other ways.',
}

/** Só letras e números, sem acento: "Mr. Mime" e "mr mime" se encontram. */
function normalize(text: string) {
  return text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

/** Pelo nome ou, com um termo só de números (aceita "#"), pelo número da Pokédex. */
function matchesTerm(learner: MoveLearner, term: string) {
  const number = /^#?(\d+)$/.exec(term.trim())?.[1]
  if (number) return learner.speciesId === Number(number)
  return normalize(learner.name).includes(normalize(term))
}

function groupLearners(learners: MoveLearner[]) {
  const groups: Record<MoveMethodTab, MoveLearner[]> = {
    'level-up': [],
    machine: [],
    egg: [],
    tutor: [],
    other: [],
  }
  for (const learner of learners) groups[getMoveMethodTab(learner.method)].push(learner)
  return groups
}

function getMethodLabel({ method, level }: MoveLearner) {
  const tab = getMoveMethodTab(method)
  if (tab === 'other') return getOtherMethodLabel(method)
  if (tab !== 'level-up') return moveMethodLabels[tab]
  return level === 0 ? formatMoveLevel(level) : `Lv. ${formatMoveLevel(level)}`
}

/** Com memo, a busca não redesenha as linhas que continuam na lista. */
const LearnerRow = memo(function LearnerRow({ learner }: { learner: MoveLearner }) {
  return (
    <li className={styles.item()}>
      <Link
        to={`/pokemon/${learner.id}`}
        className={styles.row()}
        style={{ '--type-color': getTypeColor(learner.types[0]) } as CSSProperties}
      >
        <img
          src={learner.imageUrl}
          alt=""
          loading="lazy"
          className={styles.image()}
          // Formas sem sprite ficam com o espaço vazio, sem o ícone de imagem quebrada.
          onError={(event) => (event.currentTarget.style.visibility = 'hidden')}
        />
        <span className={styles.texts()}>
          <span className={styles.name()}>{learner.name}</span>
          <span className={styles.number()}>{formatPokemonNumber(learner.speciesId)}</span>
        </span>
        <span className={styles.types()}>
          {learner.types.map((type) => (
            <TypeBadge key={type} type={type} appearance="icon" size="md" />
          ))}
        </span>
        <span className={styles.method()}>{getMethodLabel(learner)}</span>
      </Link>
    </li>
  )
})

/** Função estável para o useKeyedLoader: sem id (modal nunca aberto), não busca nada. */
const loadLearners = (id: string) => (id ? fetchMoveLearners(Number(id)) : Promise.resolve(null))

type MoveLearnersModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  moveId: number
  moveName: string
}

/**
 * Todos os Pokémon que aprendem o golpe, em abas por método, com busca por nome ou número,
 * filtro de tipo e ordenação. A lista só é buscada na primeira vez que o modal abre.
 */
export function MoveLearnersModal({ open, onOpenChange, moveId, moveName }: MoveLearnersModalProps) {
  // Depois de aberto uma vez, continua carregado: o conteúdo não some na animação de fechar.
  const [hasOpened, setHasOpened] = useState(open)
  if (open && !hasOpened) setHasOpened(true)

  const { data: learners, hasError, retry } = useKeyedLoader(
    hasOpened ? String(moveId) : '',
    loadLearners,
  )
  const groups = useMemo(() => (learners ? groupLearners(learners) : null), [learners])

  // Sem escolha do usuário, abre na primeira aba com Pokémon.
  const [selectedTab, setSelectedTab] = useState<MoveMethodTab | null>(null)
  const tab = selectedTab ?? moveMethodTabs.find((value) => groups?.[value].length) ?? 'level-up'
  const tabLearners = groups?.[tab] ?? []

  // Busca, filtro e ordenação valem para todas as abas.
  const [query, setQuery] = useState('')
  const term = useDebouncedValue(query.trim())
  const [typeFilter, setTypeFilter] = useState<string | undefined>()
  const [sort, setSort] = useState<SortOrder | undefined>()
  // O nível só existe na aba de level-up: nas outras, essa ordenação é ignorada.
  const hasLevel = tab === 'level-up'
  const activeSort = sort === 'level' && !hasLevel ? undefined : sort

  const visibleLearners = tabLearners.filter(
    (learner) =>
      matchesTerm(learner, term) && (!typeFilter || learner.types.includes(typeFilter)),
  )
  // Sem ordenação, fica a ordem da Pokédex. O sort é estável: empates continuam nela.
  if (activeSort === 'name') visibleLearners.sort((a, b) => a.name.localeCompare(b.name, 'en'))
  if (activeSort === 'level') visibleLearners.sort((a, b) => a.level - b.level)

  let toolbar
  let content
  if (hasError) {
    content = (
      <div className={styles.message()}>
        <p>Could not load the Pokémon.</p>
        <Button variant="outline" onClick={retry}>
          Try again
        </Button>
      </div>
    )
  } else if (!groups) {
    toolbar = <div className={styles.tabsSkeleton()} aria-hidden />
    content = (
      <ul className={styles.list()} role="status" aria-label="Loading Pokémon">
        {Array.from({ length: 8 }, (_, index) => (
          <li key={index} className={styles.rowSkeleton()} />
        ))}
      </ul>
    )
  } else if (learners?.length === 0) {
    content = <p className={styles.message()}>No Pokémon learns this move.</p>
  } else {
    // "Outros" só aparece quando tem algum Pokémon.
    const tabs: SegmentedTab<MoveMethodTab>[] = moveMethodTabs
      .filter((value) => value !== 'other' || groups.other.length > 0)
      .map((value) => ({ value, label: moveMethodLabels[value], count: groups[value].length }))

    toolbar = (
      <>
        <CarouselTabs
          label="Learn methods"
          itemLabel="method"
          tabs={tabs}
          value={tab}
          onChange={setSelectedTab}
        />
        <div className={styles.filters()}>
          <SearchInput
            className={styles.search()}
            placeholder="Name or number"
            aria-label="Search Pokémon"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <Select
            aria-label="Filter by type"
            placeholder="Type"
            value={typeFilter}
            onChange={setTypeFilter}
            options={getTypeSelectOptions(tabLearners.flatMap(({ types }) => types))}
            clearable
          />
          <Select
            aria-label="Sort by"
            placeholder="Sort by"
            value={activeSort}
            onChange={(value) => setSort(value as SortOrder | undefined)}
            options={hasLevel ? [nameSortOption, levelSortOption] : [nameSortOption]}
            clearable
          />
        </div>
      </>
    )

    if (visibleLearners.length === 0) {
      content = (
        <p className={styles.message()}>
          {tabLearners.length === 0 ? emptyMessages[tab] : 'No Pokémon found with these filters.'}
        </p>
      )
    } else {
      content = (
        <ul className={styles.list()} role="tabpanel" aria-label={moveMethodLabels[tab]}>
          {visibleLearners.map((learner) => (
            <LearnerRow key={`${learner.id}/${learner.method}`} learner={learner} />
          ))}
        </ul>
      )
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={moveName}
      description={`Every Pokémon that can learn ${moveName}, by method.`}
      toolbar={toolbar}
      size="lg"
      fixedHeight
    >
      {content}
    </Modal>
  )
}
