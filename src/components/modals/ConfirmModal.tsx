import type { ReactNode } from 'react'
import { tv } from 'tailwind-variants'
import { Button } from '@/components/ui/button'
import { Modal } from './Modal'

const confirmModal = tv({
  slots: {
    button: 'h-10 flex-1 cursor-pointer rounded-full',
    cancel: 'border-black/5 bg-white shadow-xs',
    confirm: 'bg-destructive text-white hover:bg-destructive/85',
  },
})

const styles = confirmModal()

type ConfirmModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  /** Texto do botão que confirma (ex.: "Excluir"). */
  confirmLabel: string
  onConfirm: () => void
}

/** Pergunta antes de uma ação que não dá para desfazer, como excluir. */
export function ConfirmModal({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
}: ConfirmModalProps) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      footer={
        <>
          <Button
            variant="outline"
            className={styles.button({ className: styles.cancel() })}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            className={styles.button({ className: styles.confirm() })}
            onClick={() => {
              onConfirm()
              onOpenChange(false)
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    />
  )
}
