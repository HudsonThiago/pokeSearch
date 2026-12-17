import { useCallback, useSyncExternalStore } from 'react'

/** Se a media query (ex.: "(min-width: 640px)") vale agora; atualiza ao redimensionar. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    [query],
  )

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}
