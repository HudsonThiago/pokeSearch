import type { ClipboardEvent, ComponentProps, KeyboardEvent } from 'react'

/**
 * O type="number" aceita "-", "+", "e" e "." (ex.: "-5", "1e3"), que não fazem sentido
 * em campos de inteiros positivos (nível, EVs, IVs).
 */
const BLOCKED_KEYS = new Set(['-', '+', 'e', 'E', '.', ','])

const DIGITS_ONLY = /^\d*$/

/**
 * Barra o texto que não for só dígitos. O beforeinput pega qualquer jeito de inserir texto
 * (teclado virtual, IME, autocompletar, arrastar), não só as teclas do teclado físico.
 */
function blockNonDigits(event: InputEvent) {
  const text = event.data ?? event.dataTransfer?.getData('text') ?? ''
  if (event.inputType.startsWith('insert') && !DIGITS_ONLY.test(text)) event.preventDefault()
}

/** O listener nativo, porque o onBeforeInput do React não recebe todos os tipos de inserção. */
function attachDigitsOnly(input: HTMLInputElement | null) {
  if (!input) return
  input.addEventListener('beforeinput', blockNonDigits)
  return () => input.removeEventListener('beforeinput', blockNonDigits)
}

type NumberInputProps = Omit<ComponentProps<'input'>, 'type' | 'inputMode' | 'ref'>

/** Campo numérico que só aceita dígitos: sem sinal, expoente ou casas decimais. */
export function NumberInput({ onKeyDown, onPaste, ...props }: NumberInputProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (BLOCKED_KEYS.has(event.key)) event.preventDefault()
    onKeyDown?.(event)
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    if (!DIGITS_ONLY.test(event.clipboardData.getData('text').trim())) event.preventDefault()
    onPaste?.(event)
  }

  return (
    <input
      {...props}
      ref={attachDigitsOnly}
      type="number"
      inputMode="numeric"
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
    />
  )
}
