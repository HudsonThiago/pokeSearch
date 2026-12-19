import { useEffect, useEffectEvent } from 'react'
import { useNavigate } from 'react-router-dom'

export type KeyboardShortcut = {
  /** Valor de KeyboardEvent.key, sem diferenciar maiúsculas (ex.: 'a', 'ArrowLeft'). */
  key: string
  /** Exige Ctrl (ou ⌘ no Mac). Sem ele, letras só valem sem nenhuma tecla modificadora. */
  ctrl?: boolean
  action: () => void
}

/** Foco num campo de texto ou dentro de um modal: os atalhos da página não valem. */
function isOutsidePage(target: EventTarget | null) {
  return (
    target instanceof Element &&
    Boolean(target.closest('input, textarea, select, [contenteditable], [role="dialog"]'))
  )
}

/** Registra atalhos de teclado na página enquanto o componente estiver na tela. */
export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[]) {
  // Sempre lê a lista mais recente sem recriar o listener a cada render.
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || isOutsidePage(event.target)) return

    const hasCtrl = event.ctrlKey || event.metaKey
    // Shift só atrapalha nas letras. Símbolos como "?" precisam de Shift (ou de AltGr)
    // dependendo do layout do teclado, então nesses vale o caractere digitado.
    const isLetter = /^[a-z]$/i.test(event.key)
    const shortcut = shortcuts.find(
      ({ key, ctrl = false }) =>
        key.toLowerCase() === event.key.toLowerCase() &&
        ctrl === hasCtrl &&
        (!isLetter || (!event.altKey && !event.shiftKey)),
    )
    if (!shortcut) return

    // Ctrl+S, Ctrl+B e Ctrl+M têm funções no navegador (salvar, favoritos...).
    event.preventDefault()
    shortcut.action()
  })

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}

/** A ou ← abre a rota anterior; D ou → abre a próxima. */
export function useNavigationShortcuts(previousTo: string | null, nextTo: string | null) {
  const navigate = useNavigate()
  const goToPrevious = () => previousTo && navigate(previousTo)
  const goToNext = () => nextTo && navigate(nextTo)

  useKeyboardShortcuts([
    { key: 'a', action: goToPrevious },
    { key: 'ArrowLeft', action: goToPrevious },
    { key: 'd', action: goToNext },
    { key: 'ArrowRight', action: goToNext },
  ])
}
