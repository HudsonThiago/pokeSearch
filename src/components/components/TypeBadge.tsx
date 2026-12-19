import { tv, type VariantProps } from 'tailwind-variants'
import { getTypeColor, getTypeIcon, getTypeLabel } from '@/lib/pokemonTypes'

const typeBadge = tv({
  slots: {
    root: 'inline-flex shrink-0 items-center gap-1 rounded-full font-semibold text-white',
    icon: 'shrink-0 rounded-full',
    // Multiplicador de dano no fim do badge (ex.: fraqueza 4×).
    multiplier: 'ml-auto rounded-full bg-white/25 px-1.5 font-bold',
  },
  variants: {
    size: {
      sm: { root: 'text-[11px]', icon: 'size-4' },
      md: { root: 'text-xs', icon: 'size-5' },
      lg: { root: 'text-sm', icon: 'size-7' },
    },
    // "label": ícone + nome do tipo. "icon": só a imagem do tipo.
    appearance: {
      label: { icon: 'bg-white/20' },
      icon: { root: 'p-0' },
    },
  },
  compoundVariants: [
    { appearance: 'label', size: 'sm', class: { root: 'py-0.5 pr-2 pl-0.5' } },
    { appearance: 'label', size: 'md', class: { root: 'py-1 pr-3 pl-1' } },
    { appearance: 'label', size: 'lg', class: { root: 'py-1 pr-3.5 pl-1' } },
  ],
  defaultVariants: {
    size: 'md',
    appearance: 'label',
  },
})

type TypeBadgeProps = VariantProps<typeof typeBadge> & {
  type: string
  /** Mostra o multiplicador de dano dentro do badge (só no formato com nome). */
  multiplier?: number
  className?: string
}

/** 0,25 e 0,5 viram frações (¼, ½), que ocupam menos espaço no badge. */
function formatMultiplier(multiplier: number) {
  if (multiplier === 0.25) return '¼'
  if (multiplier === 0.5) return '½'
  return String(multiplier)
}

export function TypeBadge({ type, size, appearance, multiplier, className }: TypeBadgeProps) {
  const label = getTypeLabel(type)
  const iconUrl = getTypeIcon(type)
  // Tipos sem ícone (ex.: "stellar") sempre mostram o nome.
  const isIconOnly = appearance === 'icon' && iconUrl !== undefined
  const styles = typeBadge({ size, appearance: isIconOnly ? 'icon' : 'label' })

  return (
    <span
      className={styles.root({ className })}
      style={isIconOnly ? undefined : { backgroundColor: getTypeColor(type) }}
      title={label}
    >
      {iconUrl && (
        <img src={iconUrl} alt={isIconOnly ? label : ''} className={styles.icon()} />
      )}
      {!isIconOnly && label}
      {!isIconOnly && multiplier !== undefined && (
        <span className={styles.multiplier()}>{formatMultiplier(multiplier)}×</span>
      )}
    </span>
  )
}
