import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

const arrowClass =
  'absolute top-1/2 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white shadow-xs transition outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 aria-disabled:pointer-events-none aria-disabled:opacity-40'

type NavigationArrowProps = {
  side: 'left' | 'right'
  label: string
  className?: string
} & (
  | {
      /** Rota de destino; null deixa a seta desabilitada (início ou fim da lista). */
      to: string | null
      onClick?: never
    }
  | {
      /** Sem rota: a seta vira um botão (ex.: carrossel). Sem onClick, fica desabilitada. */
      to?: never
      onClick: (() => void) | null
    }
)

/** Seta redonda nas laterais (anterior/próximo): das páginas de detalhe e do carrossel de times. */
export function NavigationArrow({ to, onClick, side, label, className }: NavigationArrowProps) {
  const isLeft = side === 'left'
  const Icon = isLeft ? ChevronLeft : ChevronRight
  const classes = cn(arrowClass, isLeft ? 'left-0' : 'right-0', className)
  // Mesmos atalhos de useNavigationShortcuts.
  const shortcut = isLeft ? 'A or ←' : 'D or →'
  const shortcutProps = {
    'aria-label': label,
    'aria-keyshortcuts': isLeft ? 'A ArrowLeft' : 'D ArrowRight',
    title: `${label} (${shortcut})`,
  }

  if (onClick) {
    return (
      <button type="button" className={classes} onClick={onClick} {...shortcutProps}>
        <Icon />
      </button>
    )
  }

  if (!to) {
    return (
      <span className={classes} aria-disabled>
        <Icon />
      </span>
    )
  }

  return (
    <Link to={to} className={classes} {...shortcutProps}>
      <Icon />
    </Link>
  )
}
