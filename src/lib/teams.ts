import type { PokemonSummary } from '@/services/pokemon'

// Times salvos no navegador (localStorage). O estado fica neste módulo para que
// qualquer componente que use o hook useTeams veja as mesmas mudanças.

export const MAX_TEAM_SIZE = 6
/**
 * Quantos times o jogador pode ter. Times salvos antes do limite existir continuam no
 * localStorage (nada é apagado), mas enquanto houver MAX_TEAMS ou mais não dá para criar outro.
 */
export const MAX_TEAMS = 3

export const MIN_LEVEL = 1
export const MAX_LEVEL = 100
export const MAX_MOVES = 4
export const MAX_STAT_EVS = 252
export const MAX_TOTAL_EVS = 510
export const MAX_IV = 31
/** Nível usado no cálculo dos status quando o usuário não preenche. */
export const DEFAULT_LEVEL = 50

export type Gender = 'male' | 'female'

export type TeamMemberItem = {
  id: number
  name: string
  imageUrl: string | null
}

/** Informações opcionais que o usuário preenche para cada Pokémon do time. */
export type TeamMemberDetails = {
  nickname?: string
  level?: number
  gender?: Gender
  shiny?: boolean
  item?: TeamMemberItem
  /** Slug da habilidade na PokéAPI. */
  ability?: string
  /** Slug da natureza na PokéAPI. */
  nature?: string
  /** Até 4 golpes (slugs da PokéAPI). */
  moves?: string[]
  /** EVs por status (hp, attack...). */
  evs?: Partial<Record<string, number>>
  /** IVs por status (0 a 31). Sem valor, o cálculo considera 31. */
  ivs?: Partial<Record<string, number>>
}

export type TeamMember = PokemonSummary & TeamMemberDetails

export type Team = {
  id: string
  name: string
  pokemons: TeamMember[]
}

const STORAGE_KEY = 'pokesearch:teams'

function readTeams(): Team[] {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(stored) ? stored : []
  } catch {
    return []
  }
}

let teams = readTeams()
const listeners = new Set<() => void>()

function emitChange() {
  listeners.forEach((listener) => listener())
}

function saveTeams(nextTeams: Team[]) {
  teams = nextTeams
  localStorage.setItem(STORAGE_KEY, JSON.stringify(teams))
  emitChange()
}

function updateTeam(teamId: string, update: (team: Team) => Team) {
  saveTeams(teams.map((team) => (team.id === teamId ? update(team) : team)))
}

// Mantém as abas abertas em sincronia quando outra aba altera os times.
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return
  teams = readTeams()
  emitChange()
})

export function subscribeToTeams(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getTeams() {
  return teams
}

export function canCreateTeam(currentTeams: readonly Team[] = teams) {
  return currentTeams.length < MAX_TEAMS
}

/** Primeiro "Time N" que ainda não está em uso (depois de excluir um time, o número volta). */
function getDefaultTeamName() {
  const names = new Set(teams.map((team) => team.name))
  let number = 1
  while (names.has(`Team ${number}`)) number++
  return `Team ${number}`
}

/** Cria um time vazio. Retorna null se o jogador já tiver chegado ao limite de MAX_TEAMS. */
export function createTeam(name = getDefaultTeamName()): Team | null {
  if (!canCreateTeam()) return null
  const team: Team = { id: crypto.randomUUID(), name, pokemons: [] }
  saveTeams([...teams, team])
  return team
}

export function renameTeam(teamId: string, name: string) {
  updateTeam(teamId, (team) => ({ ...team, name }))
}

export function deleteTeam(teamId: string) {
  saveTeams(teams.filter((team) => team.id !== teamId))
}

/**
 * Coloca um Pokémon numa posição do time. Numa vaga vazia ele entra no fim do time; numa
 * ocupada, troca o que estava lá mantendo só o nível (habilidade, golpes etc. dependem da
 * espécie).
 */
export function setTeamMember(teamId: string, index: number, pokemon: PokemonSummary) {
  updateTeam(teamId, (team) => {
    if (index >= team.pokemons.length) {
      if (team.pokemons.length >= MAX_TEAM_SIZE) return team
      return { ...team, pokemons: [...team.pokemons, pokemon] }
    }

    const { level } = team.pokemons[index]
    const member: TeamMember = level === undefined ? pokemon : { ...pokemon, level }
    return {
      ...team,
      pokemons: team.pokemons.map((current, position) => (position === index ? member : current)),
    }
  })
}

/**
 * Troca a forma do Pokémon (ex.: Charizard → Mega Charizard X) mantendo o que o usuário
 * preencheu. Só a habilidade sai, porque cada forma tem as suas.
 */
export function setTeamMemberForm(teamId: string, index: number, form: PokemonSummary) {
  updateTeam(teamId, (team) => ({
    ...team,
    pokemons: team.pokemons.map((member, position) => {
      if (position !== index) return member
      const { ability: _ability, ...details } = member
      return { ...details, ...form }
    }),
  }))
}

/** Atualiza as informações opcionais do Pokémon. Um campo com undefined é apagado. */
export function updateTeamMember(teamId: string, index: number, details: TeamMemberDetails) {
  updateTeam(teamId, (team) => ({
    ...team,
    pokemons: team.pokemons.map((member, position) => {
      if (position !== index) return member
      const next: TeamMember = { ...member, ...details }
      // Tira as chaves vazias para não guardar "undefined" no localStorage.
      for (const key of Object.keys(details) as (keyof TeamMemberDetails)[]) {
        if (next[key] === undefined) delete next[key]
      }
      return next
    }),
  }))
}

export function removePokemonFromTeam(teamId: string, index: number) {
  updateTeam(teamId, (team) => ({
    ...team,
    pokemons: team.pokemons.filter((_, position) => position !== index),
  }))
}
