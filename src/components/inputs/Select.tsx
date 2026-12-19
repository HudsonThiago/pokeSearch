import type { ReactNode } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import { Select as RadixSelect } from 'radix-ui'
import { tv } from 'tailwind-variants'

const select = tv({
  slots: {
    root: 'relative',
    trigger:
      'group flex h-10 w-full min-w-0 cursor-pointer items-center gap-2 rounded-full border border-black/5 bg-white pr-3 pl-4 text-left text-sm shadow-xs transition outline-none hover:border-black/15 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-placeholder:text-muted-foreground',
    // O Radix copia o conteúdo do item escolhido para dentro de um <span> aqui; o flex vale para ele.
    value:
      'flex min-w-0 flex-1 items-center truncate [&>span]:flex [&>span]:w-full [&>span]:min-w-0 [&>span]:items-center [&>span]:gap-2',
    chevron: 'size-4 shrink-0 text-muted-foreground transition group-data-[state=open]:rotate-180',
    // Espaço para o botão de limpar, que fica por cima do gatilho.
    clear:
      'absolute top-1/2 right-9 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition outline-none hover:bg-black/5 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
    content:
      'z-50 max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) min-w-48 overflow-hidden rounded-2xl border border-black/5 bg-white shadow-lg data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
    viewport: 'scrollbar-custom max-h-72 overflow-y-auto p-1.5',
    item: 'relative flex cursor-pointer items-center gap-2 rounded-xl py-2 pr-8 pl-3 text-sm outline-none select-none data-highlighted:bg-black/5 data-[state=checked]:font-semibold',
    itemText: 'flex w-full min-w-0 items-center gap-2',
    // Centralizado na vertical: sem o top, o ícone fica onde estaria no fluxo, abaixo do meio.
    itemCheck: 'absolute top-1/2 right-3 size-4 -translate-y-1/2',
  },
})

export type SelectOption = {
  value: string
  /** Conteúdo do item; aparece também no campo quando escolhido. */
  label: ReactNode
  /** Texto para busca por teclado (digitar a primeira letra). */
  textValue?: string
}

type SelectProps = {
  value: string | undefined
  /** Undefined quando o usuário limpa o campo. */
  onChange: (value: string | undefined) => void
  options: readonly SelectOption[]
  placeholder?: string
  /** Mostra um botão para limpar a escolha. */
  clearable?: boolean
  disabled?: boolean
  id?: string
  'aria-label'?: string
  className?: string
}

/** Select com a lista estilizada (Radix), no mesmo visual dos outros campos. */
export function Select({
  value,
  onChange,
  options,
  placeholder = 'Select',
  clearable = false,
  disabled,
  id,
  'aria-label': ariaLabel,
  className,
}: SelectProps) {
  const styles = select()
  const showClear = clearable && value !== undefined && !disabled

  return (
    <div className={styles.root({ className })}>
      {/* O Radix não aceita valor vazio: sem escolha, o valor é "" e o placeholder aparece. */}
      <RadixSelect.Root value={value ?? ''} onValueChange={onChange} disabled={disabled}>
        <RadixSelect.Trigger id={id} aria-label={ariaLabel} className={styles.trigger()}>
          <span className={styles.value()}>
            <RadixSelect.Value placeholder={placeholder} />
          </span>
          {showClear && <span className="size-6 shrink-0" />}
          <RadixSelect.Icon asChild>
            <ChevronDown className={styles.chevron()} />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>

        <RadixSelect.Portal>
          <RadixSelect.Content position="popper" sideOffset={6} className={styles.content()}>
            <RadixSelect.Viewport className={styles.viewport()}>
              {options.map((option) => (
                <RadixSelect.Item
                  key={option.value}
                  value={option.value}
                  textValue={option.textValue}
                  className={styles.item()}
                >
                  <RadixSelect.ItemText asChild>
                    <span className={styles.itemText()}>{option.label}</span>
                  </RadixSelect.ItemText>
                  <RadixSelect.ItemIndicator>
                    <Check className={styles.itemCheck()} />
                  </RadixSelect.ItemIndicator>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>

      {showClear && (
        <button
          type="button"
          className={styles.clear()}
          onClick={() => onChange(undefined)}
          aria-label="Clear"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  )
}
