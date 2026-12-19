import { tv } from 'tailwind-variants'
import { damageClasses, getDamageClassIcon } from '@/lib/damageClasses'

const moveCategoryBadge = tv({
  slots: {
    root: 'flex h-6 items-center justify-center gap-1 rounded-full px-1.5 text-[10px] font-semibold text-white',
    icon: 'h-3 w-auto shrink-0',
    empty: 'text-xs font-bold',
  },
})

const styles = moveCategoryBadge()

type MoveCategoryBadgeProps = {
  /** physical, special ou status. */
  damageClass: string | null
  className?: string
}

/** Mini card da categoria do golpe: fundo na cor dela, ícone branco e nome. */
export function MoveCategoryBadge({ damageClass, className }: MoveCategoryBadgeProps) {
  const category = damageClass ? damageClasses[damageClass] : undefined
  if (!category || !damageClass) return <span className={styles.empty()}>—</span>

  const iconUrl = getDamageClassIcon(damageClass)

  return (
    <span className={styles.root({ className })} style={{ backgroundColor: category.color }}>
      {iconUrl && <img src={iconUrl} alt="" className={styles.icon()} />}
      {category.label}
    </span>
  )
}
