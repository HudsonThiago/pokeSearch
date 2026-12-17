// Preferências liga/desliga salvas no navegador (localStorage), como o som mudo e o shiny.

function createBooleanPreference(storageKey: string) {
  function read() {
    try {
      return localStorage.getItem(storageKey) === 'true'
    } catch {
      return false
    }
  }

  let value = read()
  const listeners = new Set<() => void>()

  function emitChange() {
    listeners.forEach((listener) => listener())
  }

  // Mantém as abas abertas em sincronia quando outra aba muda a preferência.
  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey) return
    value = read()
    emitChange()
  })

  return {
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    get: () => value,
    toggle() {
      value = !value
      localStorage.setItem(storageKey, String(value))
      emitChange()
    },
  }
}

export type BooleanPreference = ReturnType<typeof createBooleanPreference>

/** Grito dos Pokémon mudo. */
export const mutedPreference = createBooleanPreference('pokesearch:muted')

/** Mostrar as imagens na versão shiny. */
export const shinyPreference = createBooleanPreference('pokesearch:shiny')
