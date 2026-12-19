import { useEffect, useSyncExternalStore } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { getSavedFilters } from '@/lib/savedFilters'

const noFilters = { subscribe: () => () => {}, get: () => '' }

/**
 * Filtros de uma listagem (pela rota). Na própria página valem os da URL; se a URL
 * não tiver nenhum (ex.: veio pelo menu), valem os salvos. Nas outras páginas, os salvos.
 */
export function useFilterParams(path: string) {
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  const saved = getSavedFilters(path) ?? noFilters
  const savedQuery = useSyncExternalStore(saved.subscribe, saved.get)

  const isOnPage = pathname === path
  if (isOnPage && searchParams.size > 0) return searchParams
  return new URLSearchParams(savedQuery)
}

/** Abre a listagem com os filtros e já salva, para valerem nas outras páginas. */
export function useNavigateWithFilters() {
  const navigate = useNavigate()

  return (path: string, params: URLSearchParams, options?: { replace?: boolean }) => {
    getSavedFilters(path)?.save(params)
    const query = params.toString()
    navigate(`${path}${query ? `?${query}` : ''}`, options)
  }
}

/**
 * Mantém a URL e os filtros salvos da página atual iguais: um link com filtros é salvo,
 * e uma URL sem filtros recebe os salvos (sem criar entrada no histórico).
 */
export function useFilterUrlSync() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const saved = getSavedFilters(pathname)
  const query = searchParams.toString()

  useEffect(() => {
    if (!saved) return
    if (query) {
      saved.save(new URLSearchParams(query))
    } else if (saved.get()) {
      navigate(`${pathname}?${saved.get()}`, { replace: true })
    }
  }, [saved, query, pathname, navigate])
}
