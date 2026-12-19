import { Fragment, useEffect, useRef, useState, type Key, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PaginatedList } from '@/hooks/usePaginatedList'
import { cn } from '@/lib/utils'
import { CollectionCardSkeleton } from './CollectionCard'

type InfiniteGridProps<T> = {
  list: PaginatedList<T>
  getKey: (item: T) => Key
  renderItem: (item: T) => ReactNode
  /** Card do primeiro carregamento, quando os itens não usam o CollectionCard. */
  renderSkeleton?: () => ReactNode
  /** Colunas da grade, quando os cards não seguem a largura padrão. */
  gridClassName?: string
  /** Textos da listagem. */
  labels: {
    list: string
    /** Usado em "Carregar mais ..." e "Carregando mais ...". */
    plural: string
    error: string
    end: string
    /** Mostrado quando a listagem não tem nenhum resultado (ex.: busca sem resultados). */
    empty?: string
  }
}

/**
 * Grade de cards paginada: carrega a primeira página, mostra um botão para a segunda e,
 * depois do clique, carrega as próximas automaticamente ao chegar no fim da página.
 */
export function InfiniteGrid<T>({
  list,
  getKey,
  renderItem,
  renderSkeleton = () => <CollectionCardSkeleton />,
  gridClassName,
  labels,
}: InfiniteGridProps<T>) {
  const { items, isLoading, hasError, hasMore, loadMore, pageSize } = list
  const [isInfiniteScrollEnabled, setIsInfiniteScrollEnabled] = useState(false)
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!isInfiniteScrollEnabled || !hasMore || hasError || !sentinel) return

    // Recriado a cada nova página: se o final ainda estiver visível, carrega a próxima.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) loadMore()
      },
      { rootMargin: '400px' },
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [isInfiniteScrollEnabled, hasMore, hasError, loadMore, items.length])

  function handleLoadMoreClick() {
    setIsInfiniteScrollEnabled(true)
    loadMore()
  }

  const isFirstLoad = isLoading && items.length === 0
  const isEmpty = !isLoading && !hasError && !hasMore && items.length === 0
  const showLoadMoreButton = !isInfiniteScrollEnabled && hasMore && !hasError && items.length > 0

  return (
    <>
      <section
        aria-label={labels.list}
        aria-busy={isLoading}
        className={cn(
          'grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6',
          gridClassName,
        )}
      >
        {items.map((item) => (
          <Fragment key={getKey(item)}>{renderItem(item)}</Fragment>
        ))}

        {isFirstLoad &&
          Array.from({ length: pageSize }, (_, index) => (
            <Fragment key={index}>{renderSkeleton()}</Fragment>
          ))}
      </section>

      <div ref={sentinelRef} className="mt-8 flex flex-col items-center gap-3">
        {hasError && (
          <>
            <p className="text-sm text-destructive">{labels.error}</p>
            <Button variant="outline" onClick={loadMore}>
              Try again
            </Button>
          </>
        )}

        {showLoadMoreButton && (
          <Button size="lg" onClick={handleLoadMoreClick} disabled={isLoading}>
            Load more {labels.plural}
          </Button>
        )}

        {isLoading && !isFirstLoad && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="animate-spin" />
            Loading more {labels.plural}...
          </p>
        )}

        {isEmpty && labels.empty && (
          <p className="text-center text-muted-foreground">{labels.empty}</p>
        )}

        {!hasMore && !isEmpty && <p className="text-sm text-muted-foreground">{labels.end}</p>}
      </div>
    </>
  )
}
