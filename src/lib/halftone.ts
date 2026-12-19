type HalftoneOptions = {
  /** Distância entre os pontos, em frações do raio (1 = raio inteiro). */
  spacing?: number
  /** Inclinação da grade de pontos, em graus. */
  angle?: number
  /** Raio do ponto no centro, em frações do espaçamento. Acima de ~0.71 os pontos se unem. */
  maxDotScale?: number
  /** Opacidade do preto. */
  opacity?: number
  /**
   * Largura ÷ altura. Acima de 1 o halftone vira uma elipse mais larga que alta, com os
   * pontos ainda redondos (o espaçamento é medido no raio vertical).
   */
  aspect?: number
}

/** Ponto do halftone, com o centro da forma em 0,0 e o raio vertical dela valendo 1. */
export type HalftoneDot = { x: number; y: number; radius: number }

/**
 * Pontos de um halftone circular (ou elíptico, com aspect): são maiores no centro (onde se
 * unem) e diminuem até sumir na borda.
 */
export function createHalftoneDots({
  spacing = 0.08,
  angle = 30,
  maxDotScale = 0.85,
  aspect = 1,
}: Omit<HalftoneOptions, 'opacity'> = {}) {
  const radians = (angle * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  // A grade girada precisa cobrir o maior semieixo da forma.
  const steps = Math.ceil(Math.max(aspect, 1) / spacing) + 1
  const dots: HalftoneDot[] = []

  for (let row = -steps; row <= steps; row++) {
    for (let column = -steps; column <= steps; column++) {
      // Ponto da grade girado pelo ângulo de inclinação.
      const gridX = column * spacing
      const gridY = row * spacing
      const x = gridX * cos - gridY * sin
      const y = gridX * sin + gridY * cos
      // Distância "elíptica": 1 na borda da forma, em qualquer direção.
      const distance = Math.hypot(x / aspect, y)
      if (distance >= 1) continue

      const dotRadius = spacing * maxDotScale * (1 - distance)
      if (dotRadius < 0.002) continue

      dots.push({ x, y, radius: dotRadius })
    }
  }

  return dots
}

/**
 * Gera o halftone como SVG em data URL, para usar como background-image. A forma ocupa a
 * imagem inteira.
 */
export function createHalftoneDataUrl({ opacity = 0.12, ...options }: HalftoneOptions = {}) {
  const { aspect = 1 } = options
  const circles = createHalftoneDots(options).map(
    ({ x, y, radius }) =>
      `<circle cx="${x.toFixed(4)}" cy="${y.toFixed(4)}" r="${radius.toFixed(4)}"/>`,
  )

  // A opacidade fica no grupo para os pontos unidos não escurecerem onde se sobrepõem.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-aspect} -1 ${aspect * 2} 2"><g opacity="${opacity}">${circles.join('')}</g></svg>`

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
