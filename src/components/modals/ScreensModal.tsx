import { Check, ChevronRight } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { tv } from 'tailwind-variants'
import { navItems } from '@/lib/navigation'
import { Modal } from './Modal'

const screensModal = tv({
  slots: {
    list: 'flex flex-col overflow-hidden rounded-2xl bg-white shadow-xs',
    link: 'flex items-center gap-3 px-4 py-3 transition outline-none hover:bg-black/3 focus-visible:bg-black/5',
    icon: 'flex size-10 shrink-0 items-center justify-center rounded-full bg-black/5 text-black/60 [&_svg]:size-5',
    texts: 'min-w-0 flex-1',
    label: 'block font-semibold',
    description: 'block truncate text-xs text-muted-foreground',
    trailing: 'size-4 shrink-0 text-black/35',
  },
  variants: {
    active: {
      true: { icon: 'bg-foreground text-background', trailing: 'text-foreground' },
    },
  },
})

type ScreensModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Lista das telas do site, aberta pela pokébola do footer no mobile. */
export function ScreensModal({ open, onOpenChange }: ScreensModalProps) {
  const styles = screensModal()

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Pages" description="Where do you want to go?">
      <nav aria-label="Site pages">
        <ul className={styles.list()}>
          {navItems.map(({ label, to, description, icon: Icon }) => (
            <li key={to} className="not-last:border-b not-last:border-black/5">
              <NavLink to={to} end className={styles.link()} onClick={() => onOpenChange(false)}>
                {({ isActive }) => {
                  const itemStyles = screensModal({ active: isActive })
                  const Trailing = isActive ? Check : ChevronRight

                  return (
                    <>
                      <span className={itemStyles.icon()}>
                        <Icon />
                      </span>
                      <span className={itemStyles.texts()}>
                        <span className={itemStyles.label()}>{label}</span>
                        <span className={itemStyles.description()}>{description}</span>
                      </span>
                      <Trailing className={itemStyles.trailing()} aria-hidden />
                    </>
                  )
                }}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </Modal>
  )
}
