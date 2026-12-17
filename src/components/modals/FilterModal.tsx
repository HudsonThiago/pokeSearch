import { useId, useState, type ReactNode } from 'react'
import { tv } from 'tailwind-variants'
import { Button } from '@/components/ui/button'
import { Modal } from './Modal'

const filterModal = tv({
  slots: {
    form: 'flex flex-col gap-6 py-1',
    section: 'flex flex-col gap-2.5',
    sectionHeader: 'flex flex-wrap items-center justify-between gap-2',
    sectionTitle: 'text-sm font-bold',
    sectionHint: 'text-xs text-muted-foreground',
    footerButton: 'h-10 flex-1 cursor-pointer rounded-full',
    clearButton: 'border-black/5 bg-white shadow-xs',
  },
})

type FilterSectionProps = {
  title: string
  hint?: string
  /** Controle extra ao lado do título (ex.: união ou interseção). */
  action?: ReactNode
  children: ReactNode
}

/** Uma seção do modal de filtros: título, dica e o campo. */
export function FilterSection({ title, hint, action, children }: FilterSectionProps) {
  const styles = filterModal()

  return (
    <section className={styles.section()}>
      <div className={styles.sectionHeader()}>
        <div>
          <h3 className={styles.sectionTitle()}>{title}</h3>
          {hint && <p className={styles.sectionHint()}>{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

/** Rascunho dos filtros, para editar no modal sem mexer nos filtros aplicados. */
export type FilterDraft<T> = {
  draft: T
  setDraft: (update: T | ((current: T) => T)) => void
  update: <K extends keyof T>(key: K, value: T[K]) => void
}

type FilterModalProps<T> = {
  open: boolean
  onOpenChange: (open: boolean) => void
  description: string
  /** Filtros aplicados agora; o modal edita uma cópia até clicar em "Aplicar". */
  filters: T
  /** Filtros sem nada escolhido, usados pelo botão "Limpar". */
  emptyFilters: T
  onApply: (filters: T) => void
  children: (draft: FilterDraft<T>) => ReactNode
}

/** Modal base dos filtros das listagens, com os botões "Limpar" e "Aplicar". */
export function FilterModal<T>({
  open,
  onOpenChange,
  description,
  filters,
  emptyFilters,
  onApply,
  children,
}: FilterModalProps<T>) {
  const styles = filterModal()
  const formId = useId()
  const [draft, setDraft] = useState(filters)
  const [wasOpen, setWasOpen] = useState(open)

  // Ao abrir, o rascunho volta para os filtros aplicados.
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setDraft(filters)
  }

  function update<K extends keyof T>(key: K, value: T[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Filters"
      description={description}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            className={styles.footerButton({ className: styles.clearButton() })}
            onClick={() => setDraft(emptyFilters)}
          >
            Clear
          </Button>
          {/* Fora do <form>, o botão envia pelo atributo form. */}
          <Button type="submit" form={formId} className={styles.footerButton()}>
            Apply
          </Button>
        </>
      }
    >
      <form
        id={formId}
        className={styles.form()}
        onSubmit={(event) => {
          event.preventDefault()
          onApply(draft)
          onOpenChange(false)
        }}
      >
        {children({ draft, setDraft, update })}
      </form>
    </Modal>
  )
}
