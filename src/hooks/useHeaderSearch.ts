import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getSearchPath, SEARCH_PARAM, SEARCHABLE_PAGES } from '@/lib/search'
import { useFilterParams, useNavigateWithFilters } from './useSavedFilters'

const DEBOUNCE_MS = 350

/**
 * Busca do header: pesquisa na página atual (Pokédex, itens ou golpes) e, nas outras páginas,
 * abre a Pokédex com o termo. O termo fica na URL (?q=), então dá para compartilhar e
 * voltar no histórico. Os outros filtros da listagem (ex.: tipos) continuam aplicados.
 */
export function useHeaderSearch() {
  const { pathname } = useLocation()
  const navigateWithFilters = useNavigateWithFilters()
  const searchPath = getSearchPath(pathname)
  const isOnSearchPage = pathname === searchPath
  const filterParams = useFilterParams(searchPath)

  // Termo atual da listagem; nas páginas sem busca o campo começa vazio.
  const urlTerm = isOnSearchPage ? (filterParams.get(SEARCH_PARAM) ?? '') : ''
  const [value, setValue] = useState(urlTerm)
  const [syncedTerm, setSyncedTerm] = useState(urlTerm)
  const timeoutRef = useRef<number | undefined>(undefined)

  // Se a URL mudar por fora (link, voltar no histórico), o campo acompanha.
  if (urlTerm !== syncedTerm) {
    setSyncedTerm(urlTerm)
    setValue(urlTerm)
  }

  useEffect(() => () => window.clearTimeout(timeoutRef.current), [])

  function applySearch(term: string) {
    window.clearTimeout(timeoutRef.current)
    const trimmed = term.trim()
    if (trimmed === urlTerm.trim()) return

    const params = new URLSearchParams(filterParams)
    if (trimmed) params.set(SEARCH_PARAM, trimmed)
    else params.delete(SEARCH_PARAM)
    // Na própria página a busca substitui a entrada do histórico a cada tecla.
    navigateWithFilters(searchPath, params, { replace: isOnSearchPage })
  }

  function handleChange(term: string) {
    setValue(term)
    window.clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => applySearch(term), DEBOUNCE_MS)
  }

  return {
    value,
    label: SEARCHABLE_PAGES[searchPath].label,
    onChange: handleChange,
    /** Enter busca na hora, sem esperar o debounce. */
    onSubmit: () => applySearch(value),
  }
}
