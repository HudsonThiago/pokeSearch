/**
 * Efeito ripple (onda que sai do ponto do clique) em todos os botões do site.
 *
 * Um único ouvinte no documento cobre qualquer <button> ou [role="button"], inclusive os
 * dos componentes de terceiros (Radix), sem precisar mexer em cada botão. A onda fica numa
 * camada própria (.ripple-host) com overflow escondido e o mesmo arredondamento do botão,
 * para não cortar nada que o botão mostre fora das bordas (ex.: badges).
 *
 * Para tirar o efeito de um botão específico: data-no-ripple.
 */
const rippleTargets = 'button, [role="button"]'

/** Duração da onda; igual à animação .ripple no index.css. */
const rippleDuration = 550

function isDisabled(element: Element) {
  return element.matches(':disabled') || element.getAttribute('aria-disabled') === 'true'
}

function showRipple(event: PointerEvent) {
  // Só o botão principal (ou toque); o botão direito não "aperta".
  if (event.button !== 0) return
  if (!(event.target instanceof Element)) return

  const target = event.target.closest<HTMLElement>(rippleTargets)
  if (!target || isDisabled(target) || target.closest('[data-no-ripple]')) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  // A camada se posiciona pelo botão: se ele não tiver posição, vira relative enquanto a
  // onda existir (e volta ao normal depois).
  const restorePosition = getComputedStyle(target).position === 'static'
  if (restorePosition) target.style.position = 'relative'

  const host = document.createElement('span')
  host.className = 'ripple-host'
  host.setAttribute('aria-hidden', 'true')

  // A onda cresce do ponto do clique até cobrir o botão inteiro, a partir do canto mais longe.
  const rect = target.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y))

  const wave = document.createElement('span')
  wave.className = 'ripple'
  wave.style.left = `${x - radius}px`
  wave.style.top = `${y - radius}px`
  wave.style.width = wave.style.height = `${radius * 2}px`

  host.append(wave)
  target.append(host)

  window.setTimeout(() => {
    host.remove()
    // Outra onda ainda na tela continua precisando da posição.
    if (restorePosition && !target.querySelector(':scope > .ripple-host')) {
      target.style.position = ''
    }
  }, rippleDuration)
}

/** Liga o efeito no site todo (chamado uma vez, no main.tsx). */
export function installRipple() {
  document.addEventListener('pointerdown', showRipple, { passive: true })
}
