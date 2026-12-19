import { useEffect, useRef, useState, type RefObject } from 'react'

/** Quanto falta rolar para cada lado (com 1px de folga para arredondamentos). */
export type ScrollEdges = {
  /** Há conteúdo escondido acima. */
  canScrollUp: boolean
  /** Há conteúdo escondido abaixo. */
  canScrollDown: boolean
}

const NO_EDGES: ScrollEdges = { canScrollUp: false, canScrollDown: false }

function readEdges(scrollTop: number, clientHeight: number, scrollHeight: number): ScrollEdges {
  return {
    canScrollUp: scrollTop > 1,
    canScrollDown: scrollTop + clientHeight < scrollHeight - 1,
  }
}

/**
 * Só troca o estado quando algum lado muda, para não renderizar a cada pixel rolado
 * (devolvendo o mesmo objeto, o React ignora a atualização).
 */
function keepIfSame(next: ScrollEdges) {
  return (current: ScrollEdges) =>
    current.canScrollUp === next.canScrollUp && current.canScrollDown === next.canScrollDown ? current : next
}

/**
 * Lados de um elemento com rolagem própria (ex.: corpo de um modal) que ainda têm conteúdo
 * escondido. Acompanha a rolagem e mudanças de tamanho do elemento e do conteúdo.
 */
export function useScrollEdges<T extends HTMLElement>(): [RefObject<T | null>, ScrollEdges] {
  const ref = useRef<T>(null)
  const [edges, setEdges] = useState(NO_EDGES)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const update = () => setEdges(keepIfSame(readEdges(element.scrollTop, element.clientHeight, element.scrollHeight)))
    update()

    element.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(element)
    for (const child of element.children) observer.observe(child)
    // Conteúdo que entra depois (ex.: lista carregada) também muda a altura rolável.
    const mutations = new MutationObserver(() => {
      for (const child of element.children) observer.observe(child)
      update()
    })
    mutations.observe(element, { childList: true, subtree: true })

    return () => {
      element.removeEventListener('scroll', update)
      observer.disconnect()
      mutations.disconnect()
    }
  }, [])

  return [ref, edges]
}

/** Mesma ideia de useScrollEdges, mas para a rolagem da página inteira. */
export function useWindowScrollEdges(): ScrollEdges {
  const [edges, setEdges] = useState(NO_EDGES)

  useEffect(() => {
    const root = document.documentElement
    const update = () => setEdges(keepIfSame(readEdges(window.scrollY, window.innerHeight, root.scrollHeight)))
    update()

    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    // A altura da página muda ao trocar de rota e ao carregar mais itens nas listas.
    const observer = new ResizeObserver(update)
    observer.observe(document.body)

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      observer.disconnect()
    }
  }, [])

  return edges
}
