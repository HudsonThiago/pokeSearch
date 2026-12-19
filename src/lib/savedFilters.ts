// Filtros de cada listagem salvos no navegador (localStorage), para continuarem
// aplicados ao trocar de página. Cada listagem tem a própria chave: os filtros da
// Pokédex não se misturam com os de outra página (ex.: itens).
//
// O valor salvo é a query string dos filtros (ex.: "gen=1&type=fire"), a mesma da URL.
// Assim cada página continua lendo os filtros com as próprias funções de URL.

function createSavedFilters(storageKey: string) {
  function read() {
    try {
      return localStorage.getItem(storageKey) ?? ''
    } catch {
      return ''
    }
  }

  let value = read()
  const listeners = new Set<() => void>()

  function emitChange() {
    listeners.forEach((listener) => listener())
  }

  // Mantém as abas abertas em sincronia quando outra aba muda os filtros.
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
    /** Query string salva; vazia quando não há filtros. */
    get: () => value,
    save(params: URLSearchParams) {
      const next = params.toString()
      if (next === value) return
      value = next
      try {
        if (next) localStorage.setItem(storageKey, next)
        else localStorage.removeItem(storageKey)
      } catch {
        // Sem localStorage (ex.: modo privado restrito), os filtros ficam só na URL.
      }
      emitChange()
    },
  }
}

export type SavedFilters = ReturnType<typeof createSavedFilters>

/**
 * Listagens com filtros salvos, pela rota. Para salvar os filtros de outra listagem,
 * basta registrar a rota dela aqui com uma chave própria.
 */
const savedFiltersByPath: Record<string, SavedFilters> = {
  '/': createSavedFilters('pokesearch:filters:pokedex'),
  '/items': createSavedFilters('pokesearch:filters:items'),
  '/moves': createSavedFilters('pokesearch:filters:moves'),
}

export function getSavedFilters(path: string): SavedFilters | undefined {
  return savedFiltersByPath[path]
}
