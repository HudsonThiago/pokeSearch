import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { tv } from 'tailwind-variants'
import { TypeBadge } from '@/components/components/TypeBadge'
import { SearchInput } from '@/components/inputs/SearchInput'
import { SegmentedTabs, type SegmentedTab } from '@/components/inputs/SegmentedTabs'
import { Select, type SelectOption } from '@/components/inputs/Select'
import { Button } from '@/components/ui/button'
import { useKeyedLoader } from '@/hooks/useKeyedLoader'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { getTypeColor, getTypeIcon, getTypeLabel } from '@/lib/pokemonTypes'
import { formatSlug } from '@/services/api'
import { fetchMove, type MoveSummary } from '@/services/moves'
import { fetchPokemonMoves, type PokemonMoveRef } from '@/services/pokemon'
import { Modal } from './Modal'

const damageClassIcons = import.meta.glob<string>('../../assets/images/moveType/*.png', {
  eager: true,
  import: 'default',
})

const movesModal = tv({
  slots: {
    // A partir de sm as abas cabem lado a lado. No mobile viram um carrossel cíclico de três
    // por vez: a escolhida no meio, a anterior e a próxima dos lados (dando a volta na
    // lista). Setas e arrasto escolhem a vizinha; as abas que sobram ficam escondidas à
    // direita (overflow-hidden). Setas pequenas e coladas, para caber "Outros" + número.
    carousel: 'flex shrink-0 items-center gap-0.5',
    carouselArrow:
      'flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition outline-none hover:bg-black/5 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 sm:hidden [&_svg]:size-4',
    // A animação fica nas abas (filhos), não na barra: o fundo cinza não se mexe.
    tabs: 'min-w-0 flex-1 auto-cols-[minmax(max-content,1fr)] max-sm:auto-cols-[calc((100%-0.5rem)/3)] max-sm:overflow-hidden max-sm:[&>*]:animate-in max-sm:[&>*]:fade-in-60 max-sm:[&>*]:duration-200',
    tabsSkeleton: 'skeleton h-10 shrink-0 rounded-full',
    // Busca em cima no mobile, com os dois filtros lado a lado embaixo; numa linha só a
    // partir de sm.
    // Os filtros cabem "Especial" ou "Psíquico" com o ícone e o botão de limpar.
    filters: '-mt-1 grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_10.5rem_10.5rem]',
    search: 'col-span-2 sm:col-span-1',
    // Cabeçalho das colunas, fixo acima da lista. O mx-[5px] compensa o recuo da área com
    // rolagem do Modal, para as colunas daqui alinharem com as dos cards.
    // No mobile, letra e setas menores, para os nomes caberem nas colunas estreitas.
    header:
      '-mb-2 mx-[5px] flex shrink-0 items-center gap-3 px-3 text-[9px] font-semibold tracking-wide text-muted-foreground uppercase sm:text-[10px] max-sm:[&_svg]:size-2.5',
    // No mobile o item "Movimento" não aparece (os status já ocupam a largura toda); a
    // ordenação por nome fica só a partir de sm.
    headerName: 'min-w-0 flex-1 max-sm:hidden',
    // Colunas que ordenam: o clique alterna entre decrescente, crescente e a ordem normal.
    sortButton:
      'inline-flex cursor-pointer items-center gap-0.5 rounded uppercase transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
    sortIcon: 'size-3 shrink-0',
    sortIconIdle: 'size-3 shrink-0 opacity-50',
    message: 'flex flex-col items-center gap-3 py-8 text-center text-sm text-muted-foreground',
    list: 'flex flex-col gap-2 py-1',
    // Degradê da esquerda para a direita com a cor do tipo, como no campo de golpe do time.
    // A partir de sm os status ficam na linha do nome; no mobile não cabem e descem para uma
    // linha própria, embaixo da descrição, e tudo ocupa a largura inteira do card.
    // O card inteiro é clicável: abre e fecha a descrição completa.
    row: 'grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 rounded-2xl bg-white bg-linear-to-r from-(--move-color)/35 to-white to-60% px-3 py-2.5 shadow-xs transition outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50',
    // Mesma altura dos cards carregados (com os status embaixo no mobile).
    rowSkeleton: 'skeleton h-29 shrink-0 rounded-2xl sm:h-[85px]',
    title: 'col-span-2 flex min-w-0 items-center gap-3 sm:col-span-1',
    // Ícone do tipo: à esquerda do nome a partir de sm; no mobile, na ponta direita.
    typeIcon: 'order-last shrink-0 sm:order-first',
    typeSkeleton: 'skeleton order-last size-7 shrink-0 rounded-full sm:order-first',
    name: 'min-w-0 truncate text-sm font-semibold max-sm:flex-1',
    // Método na aba "Outros" (ex.: Mudança de forma).
    methodTag:
      'shrink-0 rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground',
    // Até o fim do card; a partir de sm alinhada com o nome (ícone de 28px + gap). Fechada,
    // sempre com a altura de duas linhas, para todos os cards terem o mesmo tamanho.
    description:
      'col-span-2 row-start-2 text-justify text-xs leading-4 text-muted-foreground sm:pl-10',
    descriptionSkeleton: 'col-span-2 row-start-2 flex h-8 flex-col gap-1.5 pt-0.5 sm:pl-10',
    descriptionSkeletonLine: 'skeleton h-3 w-3/4 rounded',
    // No mobile, linha própria na largura inteira; a partir de sm, ao lado do nome.
    stats:
      'col-span-2 row-start-3 flex items-center gap-1 max-sm:w-full sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:gap-3',
    // Larguras fixas, iguais no cabeçalho e nos cards.
    cell: 'flex shrink-0 justify-center text-center',
    statValue: 'text-xs font-bold',
    statSkeleton: 'skeleton mx-auto h-4 w-7 rounded',
    // Mini card da categoria: fundo na cor dela, ícone branco e nome. Ocupa a coluna toda,
    // então os três têm a mesma largura.
    category:
      'flex h-6 w-full items-center justify-center gap-1 rounded-full px-1.5 text-[10px] font-semibold text-white',
    categoryIcon: 'h-3 w-auto shrink-0',
    // Ícone da categoria nas opções do filtro: o mesmo do mini card, num quadrado colorido.
    // No mobile, dentro do campo (o gatilho é um <button>) o ícone some para o nome caber
    // junto do botão de limpar; na lista de opções ele continua.
    optionIcon:
      'flex size-5 shrink-0 items-center justify-center rounded-full max-sm:in-[button]:hidden [&_img]:h-2.5 [&_img]:w-auto',
    optionTypeIcon: 'size-5 shrink-0 rounded-full max-sm:in-[button]:hidden',
  },
  variants: {
    // Animação do carrossel: as abas entram deslizando do lado para onde ele andou.
    slide: {
      next: { tabs: 'max-sm:[&>*]:slide-in-from-right-full' },
      previous: { tabs: 'max-sm:[&>*]:slide-in-from-left-full' },
      none: { tabs: 'max-sm:[&>*]:animate-none' },
    },
    // No mobile os números dividem a largura que sobra; a partir de sm, larguras fixas.
    column: {
      category: { cell: 'w-[5.25rem]' },
      power: { cell: 'min-w-0 flex-1 sm:w-12 sm:flex-none' },
      accuracy: { cell: 'min-w-0 flex-1 sm:w-16 sm:flex-none' },
      pp: { cell: 'min-w-0 flex-1 sm:w-10 sm:flex-none' },
      level: { cell: 'min-w-0 flex-1 sm:w-10 sm:flex-none' },
    },
    expanded: {
      true: {},
      // Fechada: duas linhas, com "…" se passar.
      false: { description: 'line-clamp-2 h-8' },
    },
  },
})

const styles = movesModal()

type Column = 'category' | 'power' | 'accuracy' | 'pp' | 'level'
/** Todas as colunas ordenam, além do nome do movimento. */
type SortColumn = Column | 'name'
type SortDirection = 'desc' | 'asc'
type Sort = { column: SortColumn; direction: SortDirection } | null

/** Colunas de texto: o primeiro clique ordena de A a Z; as de número, do maior ao menor. */
const textColumns: SortColumn[] = ['name', 'category']

/** Nome da coluna; no mobile, a versão curta (com a seta da ordenação, o nome não cabe). */
const columnLabels: Record<Column, { label: string; short: string }> = {
  category: { label: 'Category', short: 'Category' },
  power: { label: 'Power', short: 'Pow.' },
  accuracy: { label: 'Accuracy', short: 'Acc.' },
  pp: { label: 'PP', short: 'PP' },
  level: { label: 'Level', short: 'Lv.' },
}

function getSortDirectionLabel(column: SortColumn, direction: SortDirection) {
  if (textColumns.includes(column)) return direction === 'asc' ? 'A to Z' : 'Z to A'
  return direction === 'asc' ? 'ascending' : 'descending'
}

type MoveTab = 'level-up' | 'machine' | 'egg' | 'tutor' | 'other'

const tabLabels: Record<MoveTab, string> = {
  'level-up': 'Level',
  machine: 'TM',
  egg: 'Egg',
  tutor: 'Tutor',
  other: 'Other',
}

const emptyMessages: Record<MoveTab, string> = {
  'level-up': 'This Pokémon does not learn moves by level up.',
  machine: 'This Pokémon does not learn moves from TMs.',
  egg: 'This Pokémon does not learn egg moves.',
  tutor: 'This Pokémon does not learn moves from tutors.',
  other: 'No moves learned in other ways.',
}

/** Métodos raros, que ficam juntos na aba "Outros" com o nome ao lado do golpe. */
const otherMethodLabels: Record<string, string> = {
  'form-change': 'Form change',
  'stadium-surfing-pikachu': 'Surfing Pikachu (Stadium)',
  'light-ball-egg': 'Light Ball egg',
  'colosseum-purification': 'Purification (Colosseum)',
  'xd-shadow': 'Shadow move (XD)',
  'xd-purification': 'Purification (XD)',
  'zygarde-cube': 'Zygarde Cube',
  train: 'Training',
  reminder: 'Move reminder',
}

/** Ícones em assets/images/moveType (brancos, para o fundo colorido). */
const damageClasses: Record<string, { label: string; color: string }> = {
  physical: { label: 'Physical', color: '#eb5628' },
  special: { label: 'Special', color: '#375ab2' },
  status: { label: 'Status', color: '#828282' },
}

function getDamageClassIcon(damageClass: string) {
  return damageClassIcons[`../../assets/images/moveType/${damageClass}.png`]
}

const allTabs = Object.keys(tabLabels) as MoveTab[]

function getTab(method: string): MoveTab {
  return method in tabLabels ? (method as MoveTab) : 'other'
}

/** Colunas da tabela: o nível só na aba de level-up. */
function getColumns(tab: MoveTab): Column[] {
  const columns: Column[] = ['category', 'power', 'accuracy', 'pp']
  return tab === 'level-up' ? [...columns, 'level'] : columns
}

/** Separa os golpes por aba: por nível em ordem de nível, o resto em ordem alfabética. */
function groupMoves(moves: PokemonMoveRef[]) {
  const groups = Object.fromEntries(allTabs.map((tab) => [tab, [] as PokemonMoveRef[]])) as Record<
    MoveTab,
    PokemonMoveRef[]
  >
  for (const move of moves) groups[getTab(move.method)].push(move)

  for (const tab of allTabs) {
    groups[tab].sort(
      (a, b) => (tab === 'level-up' ? a.level - b.level : 0) || a.name.localeCompare(b.name),
    )
  }

  return groups
}

/** Só letras e números, sem acento: "Vine Whip", "vine-whip" e "vinewhip" se encontram. */
function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

/** Valor da coluna para ordenar; null quando o golpe não tem ou ainda não carregou. */
function getSortValue(
  column: SortColumn,
  move: PokemonMoveRef,
  data: MoveSummary | undefined,
): number | string | null {
  if (column === 'level') return move.level
  if (column === 'name') return data?.label ?? formatSlug(move.name)
  if (column === 'category') {
    return data?.damageClass ? (damageClasses[data.damageClass]?.label ?? null) : null
  }
  return data?.[column] ?? null
}

function compareValues(a: number | string, b: number | string) {
  return typeof a === 'number' && typeof b === 'number'
    ? a - b
    : String(a).localeCompare(String(b), 'en')
}

/**
 * Próximo estado ao clicar na coluna: números vão do maior ao menor, depois do menor ao
 * maior; texto de A a Z, depois de Z a A. O terceiro clique volta à ordem normal.
 */
function nextSort(sort: Sort, column: SortColumn): Sort {
  const [first, second]: SortDirection[] = textColumns.includes(column)
    ? ['asc', 'desc']
    : ['desc', 'asc']
  if (sort?.column !== column) return { column, direction: first }
  return sort.direction === first ? { column, direction: second } : null
}

/**
 * Detalhes (tipo, categoria, poder...) dos golpes da aba, para mostrar, filtrar e ordenar.
 * Os resultados entram aos poucos, juntando os que chegam no mesmo quadro numa renderização.
 * Os já buscados continuam no mapa ao trocar de aba.
 */
function useMoveDetails(names: string[]) {
  const [details, setDetails] = useState(() => new Map<string, MoveSummary>())
  const key = names.join(',')

  useEffect(() => {
    let isCurrent = true
    let pending: MoveSummary[] = []
    let frame = 0

    const flush = () => {
      frame = 0
      const batch = pending
      pending = []
      setDetails((current) => {
        const next = new Map(current)
        for (const move of batch) next.set(move.name, move)
        return next
      })
    }

    for (const name of key ? key.split(',') : []) {
      fetchMove(name)
        .then((move) => {
          if (!isCurrent) return
          pending.push(move)
          frame ||= requestAnimationFrame(flush)
        })
        // Um golpe que falhar fica com o esqueleto; os outros continuam.
        .catch(() => {})
    }

    return () => {
      isCurrent = false
      cancelAnimationFrame(frame)
    }
  }, [key])

  return details
}

/** Nível 0 no level-up é o golpe aprendido ao evoluir. */
function formatLevel(level: number) {
  return level === 0 ? 'Evo.' : String(level)
}

/** Valor da tabela; "—" quando o golpe não tem (ex.: poder de golpe de status). */
function formatStat(value: number | null, suffix = '') {
  return value === null ? '—' : `${value}${suffix}`
}

function CategoryCard({ damageClass }: { damageClass: string | null }) {
  const category = damageClass ? damageClasses[damageClass] : undefined
  if (!category || !damageClass) return <span className={styles.statValue()}>—</span>

  const iconUrl = getDamageClassIcon(damageClass)

  return (
    <span className={styles.category()} style={{ backgroundColor: category.color }}>
      {iconUrl && <img src={iconUrl} alt="" className={styles.categoryIcon()} />}
      {category.label}
    </span>
  )
}

function StatCell({ column, move, data }: { column: Column; move: PokemonMoveRef; data: MoveSummary | undefined }) {
  const cell = styles.cell({ column })

  // O nível vem da lista do Pokémon: aparece antes dos detalhes do golpe carregarem.
  if (column === 'level') {
    return <span className={`${cell} ${styles.statValue()}`}>{formatLevel(move.level)}</span>
  }
  if (!data) {
    return (
      <span className={cell}>
        <span className={styles.statSkeleton()} aria-hidden />
      </span>
    )
  }

  const values: Record<Exclude<Column, 'level' | 'category'>, string> = {
    power: formatStat(data.power),
    accuracy: formatStat(data.accuracy, '%'),
    pp: formatStat(data.pp),
  }

  return (
    <span className={cell} title={columnLabels[column].label}>
      {column === 'category' ? (
        <CategoryCard damageClass={data.damageClass} />
      ) : (
        <span className={styles.statValue()}>{values[column]}</span>
      )}
    </span>
  )
}

/** Botão de uma coluna do cabeçalho; a seta mostra a ordenação atual. */
function SortButton({
  column,
  label,
  shortLabel = label,
  sort,
  onSortChange,
}: {
  column: SortColumn
  label: string
  /** Nome no mobile, onde as colunas são estreitas. */
  shortLabel?: string
  sort: Sort
  onSortChange: (sort: Sort) => void
}) {
  const direction = sort?.column === column ? sort.direction : null
  const Icon = direction === 'desc' ? ArrowDown : direction === 'asc' ? ArrowUp : null

  return (
    <button
      type="button"
      className={styles.sortButton({ className: direction && 'text-foreground' })}
      onClick={() => onSortChange(nextSort(sort, column))}
      aria-label={
        direction
          ? `${label}: ${getSortDirectionLabel(column, direction)} order`
          : `Sort by ${label}`
      }
    >
      <span className="sm:hidden">{shortLabel}</span>
      <span className="hidden sm:inline">{label}</span>
      {Icon ? (
        <Icon className={styles.sortIcon()} aria-hidden />
      ) : (
        <ArrowUpDown className={styles.sortIconIdle()} aria-hidden />
      )}
    </button>
  )
}

/** Nomes das colunas, uma vez só acima da lista. Todas ordenam, assim como o nome. */
function ColumnsHeader({
  columns,
  sort,
  onSortChange,
}: {
  columns: Column[]
  sort: Sort
  onSortChange: (sort: Sort) => void
}) {
  return (
    <div className={styles.header()}>
      <span className={styles.headerName()}>
        <SortButton column="name" label="Move" sort={sort} onSortChange={onSortChange} />
      </span>
      <div className={styles.stats()}>
        {columns.map((column) => (
          <span key={column} className={styles.cell({ column })}>
            <SortButton
              column={column}
              label={columnLabels[column].label}
              shortLabel={columnLabels[column].short}
              sort={sort}
              onSortChange={onSortChange}
            />
          </span>
        ))}
      </div>
    </div>
  )
}

function MoveRow({ move, tab, data }: { move: PokemonMoveRef; tab: MoveTab; data: MoveSummary | undefined }) {
  // Clicar no card mostra a descrição inteira; clicar de novo volta para duas linhas.
  const [isExpanded, setIsExpanded] = useState(false)
  const rowStyles = movesModal({ expanded: isExpanded })

  const method =
    tab === 'other' ? (otherMethodLabels[move.method] ?? formatSlug(move.method)) : null
  const style = data ? ({ '--move-color': getTypeColor(data.type) } as CSSProperties) : undefined

  function handleKeyDown(event: KeyboardEvent<HTMLLIElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setIsExpanded((current) => !current)
    }
  }

  return (
    <li
      className={styles.row()}
      style={style}
      tabIndex={0}
      aria-expanded={isExpanded}
      onClick={() => setIsExpanded((current) => !current)}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.title()}>
        {data ? (
          <TypeBadge type={data.type} appearance="icon" size="lg" className={styles.typeIcon()} />
        ) : (
          <span className={styles.typeSkeleton()} aria-hidden />
        )}
        <p className={styles.name()}>{data?.label ?? formatSlug(move.name)}</p>
        {method && <span className={styles.methodTag()}>{method}</span>}
      </div>

      <div className={styles.stats()}>
        {getColumns(tab).map((column) => (
          <StatCell key={column} column={column} move={move} data={data} />
        ))}
      </div>

      {/* Sempre renderizada (mesmo vazia) para todos os cards terem a mesma altura. */}
      {data ? (
        <p className={rowStyles.description()}>{data.description}</p>
      ) : (
        <div className={styles.descriptionSkeleton()} aria-hidden>
          <span className={styles.descriptionSkeletonLine()} />
        </div>
      )}
    </li>
  )
}

const categoryOptions: SelectOption[] = Object.entries(damageClasses).map(([value, { label, color }]) => ({
  value,
  textValue: label,
  label: (
    <>
      <span className={styles.optionIcon()} style={{ backgroundColor: color }}>
        <img src={getDamageClassIcon(value)} alt="" />
      </span>
      {label}
    </>
  ),
}))

/** Só os tipos que aparecem nos golpes da aba, em ordem alfabética. */
function getTypeOptions(types: Iterable<string>): SelectOption[] {
  return [...new Set(types)]
    .sort((a, b) => getTypeLabel(a).localeCompare(getTypeLabel(b), 'en'))
    .map((type) => {
      const iconUrl = getTypeIcon(type)
      return {
        value: type,
        textValue: getTypeLabel(type),
        label: (
          <>
            {iconUrl && <img src={iconUrl} alt="" className={styles.optionTypeIcon()} />}
            {getTypeLabel(type)}
          </>
        ),
      }
    })
}

/** Função estável para o useKeyedLoader: sem id (modal nunca aberto), não busca nada. */
const loadMoves = (id: string) => (id ? fetchPokemonMoves(Number(id)) : Promise.resolve(null))

type PokemonMovesModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Id da forma: formas diferentes (ex.: regionais) aprendem golpes diferentes. */
  pokemonId: number
  pokemonName: string
}

/**
 * Todos os golpes que o Pokémon aprende, em abas por método, com busca por nome, filtros de
 * tipo e categoria e ordenação pelas colunas. A lista só é buscada na primeira vez que o
 * modal abre, e os detalhes de cada golpe só quando a aba dele aparece.
 */
export function PokemonMovesModal({ open, onOpenChange, pokemonId, pokemonName }: PokemonMovesModalProps) {
  // Depois de aberto uma vez, continua carregado: o conteúdo não some na animação de fechar.
  const [hasOpened, setHasOpened] = useState(open)
  if (open && !hasOpened) setHasOpened(true)

  const { data: moves, hasError, retry } = useKeyedLoader(
    hasOpened ? String(pokemonId) : '',
    loadMoves,
  )
  const groups = useMemo(() => (moves ? groupMoves(moves) : null), [moves])

  // Sem escolha do usuário, abre na primeira aba com golpes.
  const [selectedTab, setSelectedTab] = useState<MoveTab | null>(null)
  const tab = selectedTab ?? allTabs.find((value) => groups?.[value].length) ?? 'level-up'

  // Busca, filtros e ordenação valem para todas as abas.
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string | undefined>()
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>()
  const [sort, setSort] = useState<Sort>(null)

  const tabMoves = useMemo(() => groups?.[tab] ?? [], [groups, tab])
  const details = useMoveDetails(useMemo(() => tabMoves.map(({ name }) => name), [tabMoves]))
  const columns = getColumns(tab)
  // O nível só existe na aba de level-up: nas outras, essa ordenação é ignorada.
  const activeSort =
    sort && (sort.column === 'name' || columns.includes(sort.column)) ? sort : null

  const term = normalize(query)
  const visibleMoves = tabMoves.filter((move) => {
    const data = details.get(move.name)
    if (term && !normalize(data?.label ?? move.name).includes(term)) return false
    // Com filtro de tipo ou categoria, um golpe ainda carregando só aparece quando chegar.
    if (typeFilter && data?.type !== typeFilter) return false
    if (categoryFilter && data?.damageClass !== categoryFilter) return false
    return true
  })

  if (activeSort) {
    const factor = activeSort.direction === 'desc' ? -1 : 1
    // O sort é estável: empates ficam na ordem normal da aba. Sem valor, sempre no fim.
    visibleMoves.sort((a, b) => {
      const valueA = getSortValue(activeSort.column, a, details.get(a.name))
      const valueB = getSortValue(activeSort.column, b, details.get(b.name))
      if (valueA === null || valueB === null) return (valueA === null ? 1 : 0) - (valueB === null ? 1 : 0)
      return compareValues(valueA, valueB) * factor
    })
  }

  const typeOptions = getTypeOptions(
    tabMoves.flatMap(({ name }) => details.get(name)?.type ?? []),
  )

  // "Outros" só aparece quando tem algum golpe.
  const tabs: SegmentedTab<MoveTab>[] = allTabs
    .filter((value) => value !== 'other' || (groups?.other.length ?? 0) > 0)
    .map((value) => ({ value, label: tabLabels[value], count: groups?.[value].length }))
  const tabIndex = tabs.findIndex(({ value }) => value === tab)

  // Carrossel cíclico das abas no mobile: a lista começa na aba anterior à escolhida, para
  // a escolhida ficar no meio das três visíveis; depois da última vem a primeira. No
  // desktop as abas ficam na ordem normal, lado a lado.
  const isMobile = !useMediaQuery('(min-width: 640px)')
  const carouselTabs = isMobile
    ? tabs.map((_, offset) => tabs[(tabIndex - 1 + offset + tabs.length) % tabs.length])
    : tabs
  // Para que lado o carrossel andou por último (a animação das abas segue esse lado).
  const [slide, setSlide] = useState<'next' | 'previous' | 'none'>('none')
  const carouselStyles = movesModal({ slide })
  const swipeStartRef = useRef<number | null>(null)

  /** Escolhe a aba e anota o lado, para as abas entrarem deslizando dele. */
  function selectTab(value: MoveTab) {
    const index = tabs.findIndex((item) => item.value === value)
    if (index === tabIndex) return
    // No carrossel só as vizinhas aparecem, e na volta da lista a primeira vem depois da
    // última. Nas outras (desktop, sem animação) vale a posição.
    const isNext = index === (tabIndex + 1) % tabs.length
    const isPrevious = index === (tabIndex - 1 + tabs.length) % tabs.length
    setSlide(isNext ? 'next' : isPrevious ? 'previous' : index > tabIndex ? 'next' : 'previous')
    setSelectedTab(value)
  }

  /** Setas e arrasto: a aba vizinha, dando a volta na lista. */
  function selectNeighborTab(direction: 1 | -1) {
    const neighbor = tabs[(tabIndex + direction + tabs.length) % tabs.length]
    setSlide(direction === 1 ? 'next' : 'previous')
    setSelectedTab(neighbor.value)
  }

  // Arrastar o carrossel para o lado (mais de 40px) passa para a aba vizinha.
  function handleSwipeEnd(x: number) {
    const start = swipeStartRef.current
    swipeStartRef.current = null
    if (start === null || Math.abs(x - start) < 40) return
    selectNeighborTab(x < start ? 1 : -1)
  }

  const toolbar = groups ? (
    <>
      <div
        className={styles.carousel()}
        onPointerDown={(event) => (swipeStartRef.current = isMobile ? event.clientX : null)}
        onPointerUp={(event) => handleSwipeEnd(event.clientX)}
        onPointerCancel={() => (swipeStartRef.current = null)}
      >
        <button
          type="button"
          className={styles.carouselArrow()}
          onClick={() => selectNeighborTab(-1)}
          aria-label="Previous method"
        >
          <ChevronLeft />
        </button>
        {/* A key nova a cada troca remonta as abas no mobile, para a animação rodar de novo. */}
        <SegmentedTabs
          key={isMobile ? tab : 'desktop'}
          label="Learn methods"
          tabs={carouselTabs}
          value={tab}
          onChange={selectTab}
          dense
          className={carouselStyles.tabs()}
        />
        <button
          type="button"
          className={styles.carouselArrow()}
          onClick={() => selectNeighborTab(1)}
          aria-label="Next method"
        >
          <ChevronRight />
        </button>
      </div>
      <div className={styles.filters()}>
        <SearchInput
          className={styles.search()}
          placeholder="Search move"
          aria-label="Search move"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Select
          aria-label="Filter by type"
          placeholder="Type"
          value={typeFilter}
          onChange={setTypeFilter}
          options={typeOptions}
          clearable
        />
        <Select
          aria-label="Filter by category"
          placeholder="Category"
          value={categoryFilter}
          onChange={setCategoryFilter}
          options={categoryOptions}
          clearable
        />
      </div>
      {tabMoves.length > 0 && (
        <ColumnsHeader columns={columns} sort={activeSort} onSortChange={setSort} />
      )}
    </>
  ) : (
    !hasError && <div className={styles.tabsSkeleton()} aria-hidden />
  )

  let content
  if (hasError) {
    content = (
      <div className={styles.message()}>
        <p>Could not load the moves.</p>
        <Button variant="outline" onClick={retry}>
          Try again
        </Button>
      </div>
    )
  } else if (!groups) {
    content = (
      <ul className={styles.list()} role="status" aria-label="Loading moves">
        {Array.from({ length: 8 }, (_, index) => (
          <li key={index} className={styles.rowSkeleton()} />
        ))}
      </ul>
    )
  } else if (tabMoves.length === 0) {
    content = <p className={styles.message()}>{emptyMessages[tab]}</p>
  } else if (visibleMoves.length === 0) {
    content = <p className={styles.message()}>No moves found with these filters.</p>
  } else {
    content = (
      <ul className={styles.list()} role="tabpanel" aria-label={tabLabels[tab]}>
        {visibleMoves.map((move) => (
          <MoveRow
            key={`${move.name}/${move.method}`}
            move={move}
            tab={tab}
            data={details.get(move.name)}
          />
        ))}
      </ul>
    )
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Moves"
      description={`Everything ${pokemonName.replaceAll('-', ' ')} can learn, by method.`}
      toolbar={toolbar}
      size="lg"
      // Abas sem golpes (ex.: Ovo) não encolhem o modal: as setas do carrossel ficam no lugar.
      fixedHeight
    >
      {content}
    </Modal>
  )
}
