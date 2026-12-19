import { movePowerRanges, type MoveFilters } from '@/lib/moveFilters'
import {
  fetchResourceIndex,
  fetchResourcesPage,
  getResourceId,
  searchResources,
  type FetchListParams,
  type NamedApiResource,
} from './api'
import { createCachedLoader, fetchCsv } from './csv'
import { fetchMove, type MoveSummary } from './moves'

type MachineKind = 'tm' | 'hm' | 'tr'

export type MoveMachine = {
  kind: MachineKind
  /** Nome da máquina (ex.: "TM35"). */
  label: string
}

export type MoveListItem = MoveSummary & {
  /** Máquina que ensina o golpe, ou null se nenhum jogo tem uma. */
  machine: MoveMachine | null
  /** Sprite do disco, na cor do tipo do golpe. */
  discUrl: string
}

type MoveIndexEntry = {
  type: string
  damageClass: string
  generation: string
  power: number | null
  priority: number
  /** Tipos de máquina que já ensinaram o golpe, em qualquer jogo. */
  machineKinds: MachineKind[]
  machine: MoveMachine | null
}

/** O mesmo golpe troca de máquina entre os jogos: o HM vale mais e, depois, o jogo mais recente. */
function pickMachine(machines: MoveMachine[]) {
  return machines.findLast(({ kind }) => kind === 'hm') ?? machines.at(-1) ?? null
}

async function buildMoveIndex(): Promise<Map<number, MoveIndexEntry>> {
  const [moves, types, damageClasses, machines, items, versionGroups] = await Promise.all(
    ['moves', 'types', 'move_damage_classes', 'machines', 'items', 'version_groups'].map(fetchCsv),
  )

  const typeNames = new Map(types.map(({ id, identifier }) => [id, identifier]))
  const damageClassNames = new Map(damageClasses.map(({ id, identifier }) => [id, identifier]))
  const itemNames = new Map(items.map(({ id, identifier }) => [id, identifier]))
  const versionOrder = new Map(versionGroups.map(({ id, order }) => [id, Number(order)]))
  const getOrder = (versionGroup: string) => versionOrder.get(versionGroup) ?? 0

  // Do jogo mais antigo ao mais recente.
  const machinesByMove = new Map<string, MoveMachine[]>()
  for (const { move_id, item_id } of [...machines].sort(
    (a, b) => getOrder(a.version_group_id) - getOrder(b.version_group_id),
  )) {
    const name = itemNames.get(item_id) ?? ''
    const kind = /^(tm|hm|tr)\d+$/.exec(name)?.[1] as MachineKind | undefined
    if (!kind) continue
    const group = machinesByMove.get(move_id) ?? []
    group.push({ kind, label: name.toUpperCase() })
    machinesByMove.set(move_id, group)
  }

  return new Map(
    moves.map((row) => {
      const moveMachines = machinesByMove.get(row.id) ?? []
      return [
        Number(row.id),
        {
          type: typeNames.get(row.type_id) ?? '',
          damageClass: damageClassNames.get(row.damage_class_id) ?? '',
          generation: row.generation_id,
          power: row.power ? Number(row.power) : null,
          priority: Number(row.priority),
          machineKinds: [...new Set(moveMachines.map(({ kind }) => kind))],
          machine: pickMachine(moveMachines),
        },
      ]
    }),
  )
}

/** Atributos e máquinas de todos os golpes, para filtrar e completar os cards. */
const fetchMoveIndex = createCachedLoader(buildMoveIndex)

function matchesPower(power: number | null, ranges: string[]) {
  return movePowerRanges.some((range) => {
    if (!ranges.includes(range.value)) return false
    if (!('min' in range)) return power === null
    return power !== null && power >= range.min && power <= range.max
  })
}

function getPriorityGroup(priority: number) {
  if (priority === 0) return 'normal'
  return priority > 0 ? 'high' : 'low'
}

function matchesFilters(move: MoveIndexEntry, filters: MoveFilters) {
  const { types, categories, generations, machines, powers, priorities } = filters
  if (types.length && !types.includes(move.type)) return false
  if (categories.length && !categories.includes(move.damageClass)) return false
  if (generations.length && !generations.includes(move.generation)) return false
  if (powers.length && !matchesPower(move.power, powers)) return false
  if (priorities.length && !priorities.includes(getPriorityGroup(move.priority))) return false
  if (machines.length) {
    const kinds = move.machineKinds.length ? move.machineKinds : ['none']
    if (!kinds.some((kind) => machines.includes(kind))) return false
  }
  return true
}

const SPRITES_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items'

/** Só existe disco de HM destes tipos (os dos golpes de HM dos jogos). */
const hmDiscTypes = ['normal', 'water', 'fighting', 'flying']

/** Tipos dos spin-offs não têm disco próprio. */
const discTypeFallbacks: Record<string, string> = { shadow: 'dark' }

function getDiscUrl(type: string, machine: MoveMachine | null) {
  const kind = machine?.kind === 'hm' && hmDiscTypes.includes(type) ? 'hm' : 'tm'
  return `${SPRITES_URL}/${kind}-${discTypeFallbacks[type] ?? type}.png`
}

async function fetchMoveListItem(resource: NamedApiResource): Promise<MoveListItem> {
  const [move, index] = await Promise.all([fetchMove(resource.name), fetchMoveIndex()])
  const machine = index.get(move.id)?.machine ?? null
  return { ...move, machine, discUrl: getDiscUrl(move.type, machine) }
}

/** Golpes que passam nos filtros; com nome, na ordem de relevância da busca. */
async function findMoves(filters: MoveFilters) {
  const [resources, index] = await Promise.all([
    filters.name ? searchResources('/move', filters.name) : fetchResourceIndex('/move'),
    fetchMoveIndex(),
  ])

  return resources.filter((resource) => {
    const move = index.get(getResourceId(resource))
    return move ? matchesFilters(move, filters) : false
  })
}

/** Função de página para usePaginatedList com os golpes filtrados. */
export function createMoveListFetcher(filters: MoveFilters) {
  // Refeito a cada tentativa até dar certo: assim o "Try again" funciona depois de uma falha.
  const loadMatches = createCachedLoader(() => findMoves(filters))
  return async (params: FetchListParams) =>
    fetchResourcesPage(await loadMatches(), params, fetchMoveListItem)
}
