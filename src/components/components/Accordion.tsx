import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { tv } from 'tailwind-variants'

const accordion = tv({
  slots: {
    root: 'flex flex-col gap-2',
    item: 'group rounded-2xl bg-white shadow-xs',
    summary:
      'flex cursor-pointer list-none items-center gap-2 rounded-2xl px-4 py-3 font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden',
    title: 'min-w-0 flex-1 truncate capitalize',
    chevron: 'size-4 shrink-0 text-muted-foreground transition group-open:rotate-180',
    // Descrições (ex.: de habilidades) justificadas.
    content: 'px-4 pb-4 text-justify text-sm leading-relaxed text-muted-foreground',
  },
})

export function Accordion({ children }: { children: ReactNode }) {
  return <div className={accordion().root()}>{children}</div>
}

type AccordionItemProps = {
  title: ReactNode
  /** Conteúdo extra ao lado do título (ex.: uma etiqueta). */
  aside?: ReactNode
  children: ReactNode
}

/** Item que abre e fecha ao clicar no título. Usa <details>, então funciona sem JS. */
export function AccordionItem({ title, aside, children }: AccordionItemProps) {
  const styles = accordion()

  return (
    <details className={styles.item()}>
      <summary className={styles.summary()}>
        <span className={styles.title()}>{title}</span>
        {aside}
        <ChevronDown className={styles.chevron()} aria-hidden />
      </summary>
      <div className={styles.content()}>{children}</div>
    </details>
  )
}
