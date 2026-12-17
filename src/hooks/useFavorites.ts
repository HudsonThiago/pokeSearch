import { useSyncExternalStore } from 'react'
import { getFavorites, subscribeToFavorites } from '@/lib/favorites'

/** Ids dos Pokémon favoritos. Para favoritar, use toggleFavorite de `@/lib/favorites`. */
export function useFavorites() {
  return useSyncExternalStore(subscribeToFavorites, getFavorites)
}
