import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Activity,
  ArrowLeftRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  List,
  Loader2,
  Mars,
  Sparkles,
  Trash2,
  Venus,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { tv } from 'tailwind-variants'
import { Accordion, AccordionItem } from '@/components/components/Accordion'
import { CornerHalftone } from '@/components/components/CornerHalftone'
import { StatHexagon } from '@/components/components/StatHexagon'
import { TypeBadge } from '@/components/components/TypeBadge'
import { MoveSelect } from '@/components/inputs/MoveSelect'
import { NumberInput } from '@/components/inputs/NumberInput'
import { SearchInput } from '@/components/inputs/SearchInput'
import { SegmentedTabs, type SegmentedTab } from '@/components/inputs/SegmentedTabs'
import { Select, type SelectOption } from '@/components/inputs/Select'
import { Button } from '@/components/ui/button'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useKeyedLoader } from '@/hooks/useKeyedLoader'
import { getNatureMultiplier, NATURES } from '@/lib/natures'
import {
  calculateStat,
  formatPokemonNumber,
  getStatIcon,
  getStatLabel,
  STAT_NAMES,
} from '@/lib/pokemonStats'
import { getTypeColor } from '@/lib/pokemonTypes'
import {
  DEFAULT_LEVEL,
  MAX_IV,
  MAX_LEVEL,
  MAX_MOVES,
  MAX_STAT_EVS,
  MAX_TOTAL_EVS,
  MIN_LEVEL,
  setTeamMemberForm,
  updateTeamMember,
  type Gender,
  type TeamMember,
  type TeamMemberDetails,
} from '@/lib/teams'
import { cn } from '@/lib/utils'
import { formatSlug } from '@/services/api'
import { fetchAbility } from '@/services/abilities'
import { searchItems, type ItemSummary } from '@/services/items'
import {
  fetchPokemon,
  fetchPokemonBuildOptions,
  getShinyImageUrl,
  type PokemonAbilityRef,
} from '@/services/pokemon'
import { Modal } from './Modal'

const memberModal = tv({
  slots: {
    // Degradê com a cor do tipo vindo da direita, como o halftone no canto superior direito.
    hero: 'relative flex items-center gap-4 overflow-hidden rounded-2xl bg-white bg-linear-to-l from-(--type-color)/45 to-white to-80% p-3 shadow-xs',
    heroImage: 'relative size-24 shrink-0 object-contain drop-shadow-md',
    heroInfo: 'relative flex min-w-0 flex-1 flex-col items-start gap-1',
    // No mobile só o ícone, para não apertar o nome.
    profileLink: 'relative shrink-0 self-start rounded-full border-black/5 bg-white/80 px-3 shadow-xs',
    heroName: 'max-w-full truncate text-xl font-bold capitalize',
    heroNumber: 'text-sm font-bold text-black/55',
    heroTypes: 'flex flex-wrap gap-1',
    form: 'flex flex-col gap-5 py-4 pr-2.5',
    panel: 'flex flex-col gap-5',
    row: 'grid gap-4 sm:grid-cols-2',
    field: 'flex min-w-0 flex-col gap-1.5',
    label: 'flex items-center justify-between gap-2 text-sm font-semibold',
    hint: 'text-xs font-normal text-muted-foreground',
    input:
      'h-10 w-full min-w-0 rounded-full border border-black/5 bg-white px-4 text-sm shadow-xs outline-none transition placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50',
    chips: 'flex flex-wrap gap-2',
    chip: 'inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-black/5 bg-white px-3.5 text-sm font-semibold text-muted-foreground shadow-xs transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
    tag: 'inline-flex shrink-0 items-center gap-1 rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground',
    accordionSkeleton: 'skeleton h-12 rounded-2xl',
    chipSkeleton: 'skeleton h-10 w-24 rounded-full',
    empty: 'text-sm text-muted-foreground',
    // Item escolhido ou resultado da busca de itens.
    itemRow:
      'flex w-full items-center gap-2 rounded-full border border-black/5 bg-white py-1 pr-1 pl-2 text-left text-sm shadow-xs',
    itemImage: 'size-8 shrink-0 object-contain [image-rendering:pixelated]',
    itemName: 'min-w-0 flex-1 truncate font-semibold',
    itemResults: 'flex flex-col gap-1.5',
    itemResult:
      'cursor-pointer transition outline-none hover:border-black/15 focus-visible:ring-3 focus-visible:ring-ring/50',
    moves: 'grid gap-2 sm:grid-cols-2',
    // EVs e IVs: hexágono ao lado dos campos (embaixo no mobile).
    spread: 'grid items-center gap-5 rounded-2xl bg-white p-5 shadow-xs sm:grid-cols-[13rem_1fr]',
    spreadChart: 'mx-auto',
    spreadInputs: 'grid grid-cols-2 gap-x-3 gap-y-2',
    // Campos mais baixos que os do resto do modal, para caberem ao lado do hexágono.
    spreadInput: 'h-8 px-3',
    spreadLabel: 'flex items-center gap-1 text-xs font-semibold text-muted-foreground',
    spreadIcon: 'size-3.5 shrink-0',
    // Quadro com os status calculados.
    statsTable: 'flex flex-col gap-2.5 rounded-2xl bg-white p-4 shadow-xs',
    statsRow: 'grid grid-cols-[6.5rem_2.5rem_1fr_3.5rem] items-center gap-3 text-sm',
    statsName: 'flex items-center gap-1.5 truncate text-xs font-semibold text-muted-foreground',
    statsBase: 'text-right text-xs text-muted-foreground tabular-nums',
    statsTrack: 'h-1.5 overflow-hidden rounded-full bg-black/5',
    statsBar: 'block h-full rounded-full bg-(--type-color)',
    statsValue: 'flex items-center justify-end gap-0.5 font-bold tabular-nums',
    statsFooter: 'flex items-center justify-between border-t border-black/5 pt-2.5 text-xs text-muted-foreground',
    natureUp: 'size-3.5 text-[#16A34A]',
    natureDown: 'size-3.5 text-destructive',
  },
  variants: {
    selected: { true: { chip: 'border-foreground bg-foreground text-background hover:text-background' } },
    overLimit: { true: { hint: 'text-destructive' } },
  },
})

/** Função estável para o useKeyedLoader (a chave é o id do Pokémon). */
const loadBuildOptions = (id: string) => fetchPokemonBuildOptions(Number(id))

function Field({
  label,
  hint,
  htmlFor,
  children,
  className,
}: {
  label: string
  hint?: ReactNode
  htmlFor?: string
  children: ReactNode
  className?: string
}) {
  const styles = memberModal()
  return (
    <div className={styles.field({ className })}>
      <label className={styles.label()} htmlFor={htmlFor}>
        {label}
        {hint}
      </label>
      {children}
    </div>
  )
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/** Número digitado ou undefined se o campo ficou vazio. */
function parseNumber(value: string) {
  return value === '' ? undefined : Number(value)
}

const genderOptions: { value: Gender; label: string; icon: typeof Mars; color: string }[] = [
  { value: 'male', label: 'Male', icon: Mars, color: 'text-[#3B82F6]' },
  { value: 'female', label: 'Female', icon: Venus, color: 'text-[#E12C6A]' },
]

function ItemField({
  item,
  onChange,
}: {
  item: TeamMember['item']
  onChange: (item: TeamMember['item']) => void
}) {
  const styles = memberModal()
  const [query, setQuery] = useState('')
  const term = useDebouncedValue(query.trim())
  const [results, setResults] = useState<{ term: string; items: ItemSummary[] } | null>(null)

  useEffect(() => {
    if (!term) return
    let isCurrent = true
    searchItems(term)
      .catch(() => [])
      .then((items) => isCurrent && setResults({ term, items }))
    return () => {
      isCurrent = false
    }
  }, [term])

  if (item) {
    return (
      <Field label="Item">
        <div className={styles.itemRow()}>
          {item.imageUrl && <img src={item.imageUrl} alt="" className={styles.itemImage()} />}
          <span className={styles.itemName()}>{item.name}</span>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onChange(undefined)}
            aria-label={`Remove item ${item.name}`}
          >
            <X />
          </Button>
        </div>
      </Field>
    )
  }

  const isSearching = Boolean(term) && results?.term !== term
  const items = term && results?.term === term ? results.items : []

  return (
    <Field label="Item" hint={<span className={styles.hint()}>Optional</span>}>
      <SearchInput
        placeholder="Search item (e.g. Leftovers)"
        aria-label="Search item"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {isSearching && <Loader2 className="mx-auto size-4 animate-spin text-muted-foreground" />}
      {!isSearching && term && items.length === 0 && (
        <p className={styles.empty()}>No items found for "{term}".</p>
      )}
      {items.length > 0 && (
        <ul className={styles.itemResults()} aria-label="Items found">
          {items.map((result) => (
            <li key={result.id}>
              <button
                type="button"
                className={styles.itemRow({ className: styles.itemResult() })}
                onClick={() => {
                  onChange({ id: result.id, name: result.name, imageUrl: result.imageUrl })
                  setQuery('')
                }}
              >
                {result.imageUrl && (
                  <img src={result.imageUrl} alt="" className={styles.itemImage()} />
                )}
                <span className={styles.itemName()}>{result.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Field>
  )
}


/** Função estável para o useKeyedLoader (a chave é a lista de habilidades separada por vírgula). */
const loadAbilities = (names: string) => Promise.all(names.split(',').map(fetchAbility))

/** Habilidades do Pokémon, só para consulta: cada item abre a descrição. */
function AbilityAccordion({ abilities }: { abilities: PokemonAbilityRef[] }) {
  const styles = memberModal()
  const details = useKeyedLoader(abilities.map(({ name }) => name).join(','), loadAbilities)

  return (
    <Accordion>
      {abilities.map((ability, position) => {
        const description = details.data?.[position]?.effect
        return (
          <AccordionItem
            key={ability.name}
            title={details.data?.[position]?.name ?? formatSlug(ability.name)}
            aside={ability.isHidden && <span className={styles.tag()}>Hidden</span>}
          >
            {details.isLoading && <span className="skeleton block h-10 rounded-lg" />}
            {details.hasError && 'Could not load the description.'}
            {details.data && <p>{description || 'No description available.'}</p>}
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}

type StatValues = Partial<Record<string, number>>

/** EVs ou IVs: hexágono com os valores e um campo por status. */
function StatSpreadField({
  label,
  hint,
  values,
  chartValues = values,
  max,
  placeholder,
  onChange,
}: {
  label: string
  hint: ReactNode
  /** Valores preenchidos pelo usuário (os campos). */
  values: StatValues
  /** Valores do gráfico, quando diferentes dos campos (ex.: IV vazio conta como 31). */
  chartValues?: StatValues
  /** Máximo de cada status. */
  max: number
  placeholder: string
  onChange: (stat: string, value: string) => void
}) {
  const styles = memberModal()

  return (
    <Field label={label} hint={hint}>
      <div className={styles.spread()}>
        <StatHexagon values={chartValues} max={max} label={label} className={styles.spreadChart()} />
        <div className={styles.spreadInputs()}>
          {STAT_NAMES.map((stat) => {
            const Icon = getStatIcon(stat)
            return (
              <label key={stat} className={styles.field()}>
                <span className={styles.spreadLabel()}>
                  {Icon && <Icon className={styles.spreadIcon()} aria-hidden />}
                  {getStatLabel(stat)}
                </span>
                <NumberInput
                  className={styles.input({ className: styles.spreadInput() })}
                  min={0}
                  max={max}
                  placeholder={placeholder}
                  aria-label={`${getStatLabel(stat)} ${label}`}
                  value={values[stat] ?? ''}
                  onChange={(event) => onChange(stat, event.target.value)}
                />
              </label>
            )
          })}
        </div>
      </div>
    </Field>
  )
}

/** Status reais no nível escolhido, com natureza, EVs e IVs aplicados. */
function CalculatedStats({
  baseStats,
  member,
}: {
  baseStats: Record<string, number> | undefined
  member: TeamMember
}) {
  const styles = memberModal()
  const level = member.level ?? DEFAULT_LEVEL

  if (!baseStats) {
    return (
      <Field label="Status">
        <div className={styles.statsTable({ className: 'skeleton h-56' })} />
      </Field>
    )
  }

  const rows = STAT_NAMES.map((stat) => {
    const base = baseStats[stat] ?? 0
    const natureMultiplier = getNatureMultiplier(member.nature, stat)
    const input = { stat, level, iv: member.ivs?.[stat] ?? MAX_IV, ev: member.evs?.[stat] ?? 0 }
    const value = calculateStat({ ...input, base, natureMultiplier })
    // A barra compara com o maior valor possível no nível (base 255, tudo no máximo).
    const highest = calculateStat({ stat, level, base: 255, iv: MAX_IV, ev: MAX_STAT_EVS, natureMultiplier: 1.1 })
    return { stat, base, value, natureMultiplier, percentage: Math.min(100, (value / highest) * 100) }
  })
  const total = rows.reduce((sum, { value }) => sum + value, 0)

  return (
    <Field
      label="Status"
      hint={
        <span className={styles.hint()}>
          Level {level}
          {member.level === undefined && ' (default)'}
        </span>
      }
    >
      <div className={styles.statsTable()}>
        {rows.map(({ stat, base, value, natureMultiplier, percentage }) => {
          const Icon = getStatIcon(stat)
          return (
            <div key={stat} className={styles.statsRow()}>
              <span className={styles.statsName()}>
                {Icon && <Icon className="size-3.5 shrink-0" aria-hidden />}
                {getStatLabel(stat)}
              </span>
              <span className={styles.statsBase()} title="Base stats">
                {base}
              </span>
              <span className={styles.statsTrack()} aria-hidden>
                <span className={styles.statsBar()} style={{ width: `${percentage}%` }} />
              </span>
              <span className={styles.statsValue()}>
                {natureMultiplier > 1 && (
                  <ChevronUp className={styles.natureUp()} aria-label="Raised by nature" />
                )}
                {natureMultiplier < 1 && (
                  <ChevronDown className={styles.natureDown()} aria-label="Lowered by nature" />
                )}
                {value}
              </span>
            </div>
          )
        })}
        <div className={styles.statsFooter()}>
          <span>Base · stats at level {level}</span>
          <span>
            Total <strong className="text-foreground tabular-nums">{total}</strong>
          </span>
        </div>
      </div>
    </Field>
  )
}

/** Naturezas com o status que sobe (verde) e o que desce (vermelho), alinhados à direita. */
const natureOptions: SelectOption[] = NATURES.map((nature) => ({
  value: nature.name,
  textValue: formatSlug(nature.name),
  label: (
    <>
      <span className="font-semibold">{formatSlug(nature.name)}</span>
      {nature.increased && nature.decreased ? (
        <span className="ml-auto flex min-w-0 items-center gap-1.5 truncate text-xs text-muted-foreground">
          <span className="text-[#16A34A]">+{getStatLabel(nature.increased)}</span>
          <span className="text-destructive">−{getStatLabel(nature.decreased)}</span>
        </span>
      ) : (
        <span className="ml-auto text-xs text-muted-foreground">Neutral</span>
      )}
    </>
  ),
}))

type MemberTab = 'profile' | 'stats'

// Perfil: o que aparece no card do time (e a habilidade e os golpes). Status: tudo o que
// muda os números do Pokémon.
const memberTabs: SegmentedTab<MemberTab>[] = [
  { value: 'profile', label: 'Profile', icon: <List /> },
  { value: 'stats', label: 'Status', icon: <Activity /> },
]

type TeamMemberModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  teamId: string
  index: number
  member: TeamMember
  onReplace: () => void
  onRemove: () => void
}

/** Informações do Pokémon no time. Tudo é opcional e salvo assim que muda. */
export function TeamMemberModal({
  open,
  onOpenChange,
  teamId,
  index,
  member,
  onReplace,
  onRemove,
}: TeamMemberModalProps) {
  const styles = memberModal()
  const ids = useId()
  const [tab, setTab] = useState<MemberTab>('profile')
  const [isChangingForm, setIsChangingForm] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const options = useKeyedLoader(String(member.id), loadBuildOptions)
  const name = member.name.replaceAll('-', ' ')
  const imageUrl = member.shiny ? getShinyImageUrl(member.id) : member.imageUrl
  const typeColorStyle = { '--type-color': getTypeColor(member.types[0]) } as CSSProperties

  const evs = member.evs ?? {}
  const totalEvs = STAT_NAMES.reduce((total, stat) => total + (evs[stat] ?? 0), 0)
  const ivs = member.ivs ?? {}
  const moves = Array.from({ length: MAX_MOVES }, (_, position) => member.moves?.[position] ?? '')

  function update(details: TeamMemberDetails) {
    updateTeamMember(teamId, index, details)
  }

  function updateMove(position: number, move: string) {
    const next = moves.map((current, i) => (i === position ? move : current))
    update({ moves: next.some(Boolean) ? next : undefined })
  }

  function updateEv(stat: string, value: string) {
    const parsed = parseNumber(value)
    const others = totalEvs - (evs[stat] ?? 0)
    const next = { ...evs }
    if (parsed === undefined || Number.isNaN(parsed)) delete next[stat]
    else next[stat] = clamp(Math.round(parsed), 0, Math.min(MAX_STAT_EVS, MAX_TOTAL_EVS - others))
    update({ evs: Object.keys(next).length > 0 ? next : undefined })
  }

  function updateIv(stat: string, value: string) {
    const parsed = parseNumber(value)
    const next = { ...ivs }
    if (parsed === undefined || Number.isNaN(parsed)) delete next[stat]
    else next[stat] = clamp(Math.round(parsed), 0, MAX_IV)
    update({ ivs: Object.keys(next).length > 0 ? next : undefined })
  }

  /** Troca a forma: busca tipos e imagem da nova forma e mantém o resto do que foi preenchido. */
  async function changeForm(variety: string) {
    if (variety === member.name) return
    setIsChangingForm(true)
    setFormError(null)
    try {
      setTeamMemberForm(teamId, index, await fetchPokemon(variety))
    } catch {
      setFormError('Could not change the form.')
    } finally {
      setIsChangingForm(false)
    }
  }

  function updateLevel(value: string) {
    const parsed = parseNumber(value)
    update({
      level:
        parsed === undefined || Number.isNaN(parsed)
          ? undefined
          : clamp(Math.round(parsed), MIN_LEVEL, MAX_LEVEL),
    })
  }

  const genders = options.data?.genders
  const availableGenders = genderOptions.filter(({ value }) => genders?.[value])

  const footer = (
    <>
      <Button variant="outline" size="lg" className="rounded-full px-3" onClick={onReplace}>
        <ArrowLeftRight />
        Replace
      </Button>
      <Button variant="destructive" size="lg" className="rounded-full px-3" onClick={onRemove}>
        <Trash2 />
        Remove
      </Button>
      <Button size="lg" className="ml-auto rounded-full px-4" onClick={() => onOpenChange(false)}>
        Done
      </Button>
    </>
  )

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Team Pokémon"
      description="Fill in only what you want: changes are saved instantly."
      toolbar={
        <SegmentedTabs label="Pokémon details" tabs={memberTabs} value={tab} onChange={setTab} />
      }
      footer={footer}
      size="lg"
    >
      {/* --type-color vale para o modal todo: hero, gráficos e barras. */}
      <div className={styles.form()} style={typeColorStyle}>
        <section className={styles.hero()} aria-label={name}>
          <CornerHalftone />
          {imageUrl && <img src={imageUrl} alt={name} className={styles.heroImage()} />}
          <div className={styles.heroInfo()}>
            <span className={styles.heroNumber()}>{formatPokemonNumber(member.speciesId)}</span>
            <h3 className={styles.heroName()} title={name}>
              {member.nickname || name}
            </h3>
            {member.nickname && <span className="text-sm capitalize text-black/60">{name}</span>}
            <div className={styles.heroTypes()}>
              {member.types.map((type) => (
                <TypeBadge key={type} type={type} size="sm" />
              ))}
            </div>
          </div>
          <Button
            asChild
            variant="outline"
            size="lg"
            className={styles.profileLink()}
          >
            <Link to={`/pokemon/${member.id}`} aria-label={`View the profile of ${name}`}>
              <span className="hidden sm:inline">View profile</span>
              <ArrowUpRight />
            </Link>
          </Button>
        </section>

        <div role="tabpanel" className={styles.panel()}>
          {tab === 'profile' ? (
            <>
              <div className={styles.row()}>
                <Field label="Nickname" htmlFor={`${ids}-nickname`}>
                  <input
                    id={`${ids}-nickname`}
                    className={styles.input()}
                    placeholder={formatSlug(member.name)}
                    maxLength={20}
                    value={member.nickname ?? ''}
                    onChange={(event) => update({ nickname: event.target.value || undefined })}
                  />
                </Field>

                <Field
                  label="Variety"
                  htmlFor={`${ids}-variety`}
                  hint={formError && <span className={styles.hint({ overLimit: true })}>{formError}</span>}
                >
                  <Select
                    id={`${ids}-variety`}
                    value={member.name}
                    onChange={(variety) => variety && changeForm(variety)}
                    options={(options.data?.varieties ?? []).map(({ name: variety, isDefault }) => ({
                      value: variety,
                      textValue: formatSlug(variety),
                      label: (
                        <>
                          <span className="truncate">{formatSlug(variety)}</span>
                          {isDefault && <span className="ml-auto text-xs text-muted-foreground">Default</span>}
                        </>
                      ),
                    }))}
                    placeholder={formatSlug(member.name)}
                    // Sem formas alternativas não há o que escolher.
                    disabled={!options.data || options.data.varieties.length < 2 || isChangingForm}
                  />
                </Field>
              </div>

              <div className={styles.row()}>
                <Field label="Gender">
                  <div className={styles.chips()} role="group" aria-label="Gender">
                    {options.isLoading && <span className={styles.chipSkeleton()} />}
                    {!options.isLoading && genders && availableGenders.length === 0 && (
                      <p className={styles.empty()}>This Pokémon has no gender.</p>
                    )}
                    {availableGenders.map(({ value, label, icon: Icon, color }) => {
                      const isSelected = member.gender === value
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={isSelected}
                          className={styles.chip({ selected: isSelected })}
                          onClick={() => update({ gender: isSelected ? undefined : value })}
                        >
                          <Icon className={cn('size-4', !isSelected && color)} />
                          {label}
                        </button>
                      )
                    })}
                  </div>
                </Field>

                <Field label="Shiny">
                  <div className={styles.chips()}>
                    <button
                      type="button"
                      aria-pressed={Boolean(member.shiny)}
                      className={styles.chip({ selected: Boolean(member.shiny) })}
                      onClick={() => update({ shiny: member.shiny ? undefined : true })}
                    >
                      <Sparkles className="size-4" />
                      {member.shiny ? 'Shiny' : 'Normal'}
                    </button>
                  </div>
                </Field>
              </div>

              <ItemField item={member.item} onChange={(item) => update({ item })} />

              <Field label="Abilities">
                {options.isLoading && <span className={styles.accordionSkeleton()} />}
                {options.hasError && (
                  <p className={styles.empty()}>Could not load the abilities.</p>
                )}
                {options.data && (
                  <AbilityAccordion abilities={options.data.abilities} />
                )}
              </Field>

              <Field label="Moves" hint={<span className={styles.hint()}>Up to {MAX_MOVES}</span>}>
                <div className={styles.moves()}>
                  {moves.map((move, position) => (
                    <MoveSelect
                      key={position}
                      value={move}
                      moves={options.data?.moves ?? []}
                      // Um golpe não se repete no mesmo Pokémon.
                      excluded={moves.filter((other, i) => other && i !== position)}
                      placeholder={`Move ${position + 1}`}
                      disabled={!options.data}
                      onChange={(next) => updateMove(position, next)}
                    />
                  ))}
                </div>
              </Field>
            </>
          ) : (
            <>
              <div className={styles.row()}>
                <Field
                  label="Level"
                  htmlFor={`${ids}-level`}
                  hint={<span className={styles.hint()}>{`${MIN_LEVEL} to ${MAX_LEVEL}`}</span>}
                >
                  <NumberInput
                    id={`${ids}-level`}
                    className={styles.input()}
                    min={MIN_LEVEL}
                    max={MAX_LEVEL}
                    placeholder="—"
                    value={member.level ?? ''}
                    onChange={(event) => updateLevel(event.target.value)}
                  />
                </Field>

                <Field label="Nature" htmlFor={`${ids}-nature`}>
                  <Select
                    id={`${ids}-nature`}
                    value={member.nature}
                    onChange={(nature) => update({ nature })}
                    options={natureOptions}
                    placeholder="Choose a nature"
                    clearable
                  />
                </Field>
              </div>

              <StatSpreadField
                label="EVs"
                hint={
                  <span className={styles.hint({ overLimit: totalEvs >= MAX_TOTAL_EVS })}>
                    {totalEvs}/{MAX_TOTAL_EVS}
                  </span>
                }
                values={evs}
                max={MAX_STAT_EVS}
                placeholder="0"
                onChange={updateEv}
              />

              <StatSpreadField
                label="IVs"
                hint={<span className={styles.hint()}>0 a {MAX_IV} · vazio conta como {MAX_IV}</span>}
                values={ivs}
                chartValues={Object.fromEntries(STAT_NAMES.map((stat) => [stat, ivs[stat] ?? MAX_IV]))}
                max={MAX_IV}
                placeholder={String(MAX_IV)}
                onChange={updateIv}
              />

              <CalculatedStats baseStats={options.data?.baseStats} member={member} />
            </>
          )}
        </div>
      </div>
    </Modal>
  )
}
