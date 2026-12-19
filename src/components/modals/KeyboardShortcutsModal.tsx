import { Fragment } from 'react'
import { tv } from 'tailwind-variants'
import { shortcutGroups } from '@/lib/shortcuts'
import { Modal } from './Modal'

const shortcutsModal = tv({
  slots: {
    groups: 'flex flex-col gap-5 py-1',
    group: 'flex flex-col gap-2',
    groupTitle: 'text-xs font-bold tracking-wide text-muted-foreground uppercase',
    list: 'flex flex-col overflow-hidden rounded-2xl bg-white shadow-xs',
    row: 'flex items-center justify-between gap-4 px-4 py-3 not-last:border-b not-last:border-black/5',
    description: 'text-sm',
    keys: 'flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground',
    // Tecla com uma "base" embaixo, como uma tecla física.
    key: 'inline-flex h-7 min-w-7 items-center justify-center rounded-lg border border-black/10 bg-background px-2 font-sans text-xs font-semibold text-foreground shadow-[0_2px_0_rgb(0_0_0/0.08)]',
  },
})

type KeyboardShortcutsModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function KeyboardShortcutsModal({ open, onOpenChange }: KeyboardShortcutsModalProps) {
  const styles = shortcutsModal()

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Keyboard shortcuts"
      description="They work when you are not typing in a field."
    >
      <div className={styles.groups()}>
        {shortcutGroups.map((group) => (
          <section key={group.title} className={styles.group()}>
            <h3 className={styles.groupTitle()}>{group.title}</h3>

            <dl className={styles.list()}>
              {group.shortcuts.map((shortcut) => (
                <div key={shortcut.description} className={styles.row()}>
                  <dt className={styles.description()}>{shortcut.description}</dt>
                  <dd className={styles.keys()}>
                    {shortcut.alternatives.map((combination, index) => (
                      <Fragment key={combination.join('+')}>
                        {index > 0 && <span>or</span>}
                        {combination.map((key, keyIndex) => (
                          <Fragment key={key}>
                            {keyIndex > 0 && <span aria-hidden>+</span>}
                            <kbd className={styles.key()}>{key}</kbd>
                          </Fragment>
                        ))}
                      </Fragment>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </Modal>
  )
}
