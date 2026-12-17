// Pokémon favoritos, salvos no navegador (localStorage) pelo id.

const STORAGE_KEY = 'pokesearch:favorites'

function readFavorites(): number[] {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(stored) ? stored.filter((id) => typeof id === 'number') : []
  } catch {
    return []
  }
}

let favorites = readFavorites()
const listeners = new Set<() => void>()

function emitChange() {
  listeners.forEach((listener) => listener())
}

// Mantém as abas abertas em sincronia quando outra aba altera os favoritos.
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return
  favorites = readFavorites()
  emitChange()
})

export function subscribeToFavorites(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getFavorites() {
  return favorites
}

export function toggleFavorite(pokemonId: number) {
  favorites = favorites.includes(pokemonId)
    ? favorites.filter((id) => id !== pokemonId)
    : [...favorites, pokemonId]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
  emitChange()
}
