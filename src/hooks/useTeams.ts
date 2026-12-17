import { useSyncExternalStore } from 'react'
import { getTeams, subscribeToTeams } from '@/lib/teams'

/** Times salvos no navegador. As ações (criar, renomear...) ficam em `@/lib/teams`. */
export function useTeams() {
  return useSyncExternalStore(subscribeToTeams, getTeams)
}
