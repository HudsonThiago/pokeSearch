import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'

type PageContainerProps = {
  /** Sem título, a página monta o próprio topo. */
  title?: string
  description?: string
  className?: string
  style?: CSSProperties
  children: ReactNode
}

/**
 * Área principal das páginas. A margem esquerda maior a partir do lg reserva espaço
 * para a navbar fixa do lado esquerdo.
 */
export function PageContainer({ title, description, className, style, children }: PageContainerProps) {
  return (
    <main
      className={cn(
        'mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 lg:px-16 lg:pl-28 xl:pl-44 2xl:pl-16',
        className,
      )}
      style={style}
    >
      {title && (
        <header className="mb-6">
          <h1 className="text-2xl font-bold">{title}</h1>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </header>
      )}

      {children}
    </main>
  )
}
