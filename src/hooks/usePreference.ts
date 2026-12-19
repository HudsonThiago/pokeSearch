import { useSyncExternalStore } from 'react'
import type { BooleanPreference } from '@/lib/preferences'

/** Valor atual de uma preferência salva. Para alternar, use `preference.toggle()`. */
export function usePreference(preference: BooleanPreference) {
  return useSyncExternalStore(preference.subscribe, preference.get)
}
