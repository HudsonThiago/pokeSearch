import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { tv } from 'tailwind-variants'
import { useScrollEdges } from '@/hooks/useScrollEdges'

const modal = tv({
  slots: {
    overlay:
      'fixed inset-0 z-40 bg-black/40 backdrop-blur-xs data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0',
    // Sempre centralizado na tela, também no mobile (com 1rem de margem nas laterais).
    content:
      'fixed top-1/2 left-1/2 z-50 flex max-h-[85svh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-3xl bg-background p-5 shadow-xl outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
    header: 'flex items-start gap-3',
    titles: 'min-w-0 flex-1',
    title: 'text-lg font-bold',
    description: 'text-sm text-muted-foreground',
    close:
      'flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-black/60 shadow-xs transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
    // Só o conteúdo rola; a barra (scrollbar-custom) fica no espaço da margem da direita
    // para o conteúdo continuar alinhado com o título.
    // scroll-fade (index.css): o conteúdo some num degradê nas bordas que ainda podem rolar.
    body: 'scrollbar-custom scroll-fade -mr-2.5 min-h-0 overflow-y-auto p-[5px]',
    footer: 'flex gap-2',
  },
  variants: {
    size: {
      md: {},
      // Mais largo e com altura fixa (ex.: listas com abas, que mudam de tamanho).
      lg: { content: 'sm:h-[min(44rem,85svh)] max-w-2xl' },
    },
    // Altura fixa também no mobile: o modal não encolhe quando a lista fica curta, e o que
    // está no topo (ex.: abas com setas) não muda de lugar na tela.
    fixedHeight: {
      true: { content: 'h-[min(44rem,85svh)]' },
    },
  },
  defaultVariants: { size: 'md' },
})

type ModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  /** Sem conteúdo (ex.: confirmação), o modal fica só com título e ações. */
  children?: ReactNode
  /** Ações fixas embaixo do modal, fora da área com rolagem. */
  footer?: ReactNode
  /** Conteúdo fixo entre o título e a área com rolagem (ex.: busca e abas). */
  toolbar?: ReactNode
  size?: 'md' | 'lg'
  /** Mesma altura em qualquer tela, com pouco ou muito conteúdo. */
  fixedHeight?: boolean
}

/**
 * Área com rolagem do modal. Fica num componente próprio porque só existe enquanto o modal
 * está aberto: assim o hook começa a observar quando o elemento aparece.
 */
function ModalBody({ className, children }: { className: string; children: ReactNode }) {
  const [ref, { canScrollUp, canScrollDown }] = useScrollEdges<HTMLDivElement>()

  return (
    <div
      ref={ref}
      className={className}
      data-fade-top={canScrollUp || undefined}
      data-fade-bottom={canScrollDown || undefined}
    >
      {children}
    </div>
  )
}

/** Modal base do projeto: fecha no X, no Esc e ao clicar fora. */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  toolbar,
  size,
  fixedHeight = false,
}: ModalProps) {
  const styles = modal({ size, fixedHeight })

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay()} />
        <Dialog.Content className={styles.content()}>
          <div className={styles.header()}>
            <div className={styles.titles()}>
              <Dialog.Title className={styles.title()}>{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className={styles.description()}>{description}</Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            <Dialog.Close className={styles.close()} aria-label="Close">
              <X className="size-4" />
            </Dialog.Close>
          </div>

          {toolbar}
          {children != null && <ModalBody className={styles.body()}>{children}</ModalBody>}
          {footer && <div className={styles.footer()}>{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
