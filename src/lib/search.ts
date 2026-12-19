/** Parâmetro da URL com o termo da busca do header (ex.: #/items?q=potion). */
export const SEARCH_PARAM = 'q'

/**
 * Páginas com busca própria. As páginas de detalhe usam a busca da lista delas (ex.: a
 * página de um item busca e filtra os itens); nas outras, a busca do header abre a Pokédex.
 */
export const SEARCHABLE_PAGES = {
  '/': { label: 'Search Pokémon' },
  '/items': { label: 'Search item' },
  '/moves': { label: 'Search move' },
} as const

export type SearchablePath = keyof typeof SEARCHABLE_PAGES

/** Páginas de detalhe que usam a busca de uma lista (ex.: /items/25 → /items). */
const DETAIL_PAGES: Record<string, SearchablePath> = {
  '/items/': '/items',
}

export function getSearchPath(pathname: string): SearchablePath {
  if (pathname in SEARCHABLE_PAGES) return pathname as SearchablePath
  const detail = Object.keys(DETAIL_PAGES).find((prefix) => pathname.startsWith(prefix))
  return detail ? DETAIL_PAGES[detail] : '/'
}
