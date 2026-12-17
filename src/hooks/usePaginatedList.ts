import { useCallback, useEffect, useRef, useState } from 'react'
import type { FetchListParams, ListPage } from '@/services/api'

const PAGE_SIZE = 30

/** Carrega uma listagem da PokéAPI de 30 em 30, acumulando os resultados. */
export function usePaginatedList<T>(fetchPage: (params: FetchListParams) => Promise<ListPage<T>>) {
  const [items, setItems] = useState<T[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [hasMore, setHasMore] = useState(true)

  const offsetRef = useRef(0)
  const isLoadingRef = useRef(false)
  const fetchPageRef = useRef(fetchPage)

  const loadMore = useCallback(async () => {
    if (isLoadingRef.current) return

    isLoadingRef.current = true
    setIsLoading(true)
    setHasError(false)

    try {
      const page = await fetchPageRef.current({
        offset: offsetRef.current,
        limit: PAGE_SIZE,
      })

      offsetRef.current += page.results.length
      setItems((current) => [...current, ...page.results])
      setHasMore(page.hasMore)
    } catch {
      setHasError(true)
    } finally {
      isLoadingRef.current = false
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (offsetRef.current === 0) loadMore()
  }, [loadMore])

  return { items, isLoading, hasError, hasMore, loadMore, pageSize: PAGE_SIZE }
}

export type PaginatedList<T> = ReturnType<typeof usePaginatedList<T>>
