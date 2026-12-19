import pokeballIcon from '@/assets/images/pokeball.svg'
import { getTypeColor, getTypeIcon } from '@/lib/pokemonTypes'
import { MAX_TEAM_SIZE, type Gender, type Team, type TeamMember } from '@/lib/teams'
import { getShinyImageUrl } from '@/services/pokemon'

// Gera uma imagem PNG do time num <canvas>, sem dependências.
// - Moldura branca grossa em volta de tudo.
// - Fundo na cor base do time, "distorcido" com manchas e ondas, e halftone nos cantos.
// - Logo do PokeSearch no canto superior esquerdo e a contagem de Pokémon à direita.
// - Vagas 3×2: sprite pequeno sobre uma pokébola preta transparente, com os atributos
//   escolhidos (habilidade, natureza, item) em volta e os golpes embaixo.
// - Endereço do site num card preto translúcido, centralizado na base.
// As vagas não têm card: o Pokémon e as informações ficam direto sobre o fundo.

/** A imagem é quadrada: 1500 × 1500. */
const WIDTH = 1500
const HEIGHT = 1500
const FRAME = 28
const PADDING = 48
/** Espaço entre as colunas. */
const GAP = 28
/**
 * Espaço entre as fileiras. As vagas não têm card e começam com uma folga em cima (os
 * atributos ficam a uns 75px do topo), então não precisam de espaço extra entre si.
 */
const ROW_GAP = 0
const COLUMNS = 3
const ROWS = Math.ceil(MAX_TEAM_SIZE / COLUMNS)
/** Espaço da logo e da contagem; o resto é respiro antes dos Pokémon. */
const HEADER_HEIGHT = 150
const CONTENT_LEFT = FRAME + PADDING
const SLOT_WIDTH = (WIDTH - CONTENT_LEFT * 2 - GAP * (COLUMNS - 1)) / COLUMNS
/** Faixa no pé da imagem, abaixo das vagas, para o card com o endereço do site. */
const FOOTER_SPACE = 16
/** As vagas dividem a altura que sobra (≈ 591px), para a imagem fechar em HEIGHT. */
const SLOT_HEIGHT =
  (HEIGHT - (FRAME + PADDING) * 2 - HEADER_HEIGHT - FOOTER_SPACE - (ROWS - 1) * ROW_GAP) / ROWS
/** Centro vertical do sprite (e da pokébola atrás dele) em relação ao topo da vaga. */
const SPRITE_CENTER = 225
const SPRITE_SIZE = 250
const POKEBALL_SIZE = 330

const FONT = '"Geist Variable", system-ui, sans-serif'
const TEXT = '#1f1f1f'
const NEUTRAL_COLOR = '#929BA3'

function font(weight: number, size: number) {
  return `${weight} ${size}px ${FONT}`
}

/**
 * Carrega uma imagem para desenhar no canvas. Os sprites vêm do raw.githubusercontent.com, que
 * libera CORS; com crossOrigin = 'anonymous' o canvas não fica "sujo" e o toBlob funciona.
 * Se a imagem falhar, a vaga é desenhada sem ela em vez de quebrar a imagem toda.
 */
function loadImage(src: string | null | undefined): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null)
  return new Promise((resolve) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

/** Slug da PokéAPI em texto: "special-attack" → "Special Attack". */
function formatSlug(text: string) {
  return text.replaceAll('-', ' ').replace(/(^|\s)\S/g, (letter) => letter.toUpperCase())
}

/** Corta o texto com "…" para caber na largura. */
function fitText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (context.measureText(text).width <= maxWidth) return text
  let end = text.length
  while (end > 0 && context.measureText(`${text.slice(0, end)}…`).width > maxWidth) end--
  return `${text.slice(0, end).trimEnd()}…`
}

type Rgb = [number, number, number]

function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

/** Mistura a cor com outra (amount 0 = só a cor, 1 = só a outra). */
function mix(color: Rgb, other: Rgb, amount: number): Rgb {
  return color.map((channel, index) => Math.round(channel + (other[index] - channel) * amount)) as Rgb
}

function rgba([red, green, blue]: Rgb, alpha = 1) {
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

const WHITE: Rgb = [255, 255, 255]
const BLACK: Rgb = [0, 0, 0]

/** Cor base do fundo: o tipo principal que mais aparece no time. */
function getBaseColor(team: Team) {
  const counts = new Map<string, number>()
  for (const member of team.pokemons) {
    const color = getTypeColor(member.types[0])
    counts.set(color, (counts.get(color) ?? 0) + 1)
  }
  let best = NEUTRAL_COLOR
  let bestCount = 0
  for (const [color, count] of counts) {
    if (count > bestCount) [best, bestCount] = [color, count]
  }
  return hexToRgb(best)
}

type MemberImages = {
  sprite: HTMLImageElement | null
  item: HTMLImageElement | null
  types: (HTMLImageElement | null)[]
}

function loadMemberImages(member: TeamMember): Promise<MemberImages> {
  const spriteUrl = member.shiny ? getShinyImageUrl(member.id) : member.imageUrl
  return Promise.all([
    loadImage(spriteUrl),
    loadImage(member.item?.imageUrl),
    Promise.all(member.types.map((type) => loadImage(getTypeIcon(type)))),
  ]).then(([sprite, item, types]) => ({ sprite, item, types }))
}

// ---------------------------------------------------------------------------------------------
// Fundo

/** Halftone circular: pontos grandes perto do centro (cx, cy) que somem até o raio. */
function drawHalftone(context: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  const spacing = 28
  const angle = (30 * Math.PI) / 180
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const steps = Math.ceil(radius / spacing) + 1
  // Degradê do opaco (no canto) para o translúcido (na borda do círculo), somado à redução
  // do tamanho dos pontos.
  const fade = context.createRadialGradient(cx, cy, 0, cx, cy, radius)
  fade.addColorStop(0, 'rgba(0, 0, 0, 0.22)')
  fade.addColorStop(1, 'rgba(0, 0, 0, 0)')
  context.fillStyle = fade
  context.beginPath()
  for (let row = -steps; row <= steps; row++) {
    for (let column = -steps; column <= steps; column++) {
      const gridX = column * spacing
      const gridY = row * spacing
      const x = gridX * cos - gridY * sin
      const y = gridX * sin + gridY * cos
      const distance = Math.hypot(x, y) / radius
      if (distance >= 1) continue
      const dotRadius = spacing * 0.8 * (1 - distance)
      if (dotRadius < 0.6) continue
      context.moveTo(cx + x + dotRadius, cy + y)
      context.arc(cx + x, cy + y, dotRadius, 0, Math.PI * 2)
    }
  }
  context.fill()
}

function drawBackground(context: CanvasRenderingContext2D, team: Team) {
  const base = getBaseColor(team)
  const inner = { x: FRAME, y: FRAME, width: WIDTH - FRAME * 2, height: HEIGHT - FRAME * 2 }

  // Moldura branca grossa: o canvas todo branco e o fundo colorido num retângulo reto por dentro.
  context.fillStyle = '#fff'
  context.fillRect(0, 0, WIDTH, HEIGHT)

  context.save()
  context.beginPath()
  context.rect(inner.x, inner.y, inner.width, inner.height)
  context.clip()

  // Cor base clareada, para o texto escuro continuar legível em qualquer tipo.
  context.fillStyle = rgba(mix(base, WHITE, 0.45))
  context.fillRect(inner.x, inner.y, inner.width, inner.height)

  // "Distorção": manchas grandes e suaves em tons da cor base e das cores do time.
  const teamColors = team.pokemons.map((member) => hexToRgb(getTypeColor(member.types[0])))
  const blobs: { x: number; y: number; r: number; color: Rgb; alpha: number }[] = [
    { x: 0.15, y: 0.2, r: 0.55, color: mix(base, WHITE, 0.15), alpha: 0.8 },
    { x: 0.85, y: 0.3, r: 0.5, color: teamColors[1] ?? mix(base, BLACK, 0.1), alpha: 0.35 },
    { x: 0.6, y: 0.75, r: 0.6, color: mix(base, WHITE, 0.6), alpha: 0.7 },
    { x: 0.1, y: 0.9, r: 0.45, color: teamColors[2] ?? mix(base, BLACK, 0.15), alpha: 0.3 },
    { x: 0.95, y: 0.95, r: 0.4, color: mix(base, BLACK, 0.12), alpha: 0.45 },
  ]
  for (const blob of blobs) {
    const x = inner.x + blob.x * inner.width
    const y = inner.y + blob.y * inner.height
    const radius = blob.r * inner.width
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius)
    gradient.addColorStop(0, rgba(blob.color, blob.alpha))
    gradient.addColorStop(1, rgba(blob.color, 0))
    context.fillStyle = gradient
    context.fillRect(inner.x, inner.y, inner.width, inner.height)
  }

  // Ondas diagonais claras, como um reflexo distorcido.
  context.lineCap = 'round'
  for (let wave = 0; wave < 5; wave++) {
    context.beginPath()
    const offset = inner.y - 200 + wave * 360
    for (let x = inner.x - 50; x <= inner.x + inner.width + 50; x += 20) {
      const y = offset + x * 0.35 + Math.sin(x / 140 + wave * 1.7) * 45
      if (x === inner.x - 50) context.moveTo(x, y)
      else context.lineTo(x, y)
    }
    context.strokeStyle = `rgba(255, 255, 255, ${0.14 - wave * 0.015})`
    context.lineWidth = 70 - wave * 8
    context.stroke()
  }

  // Halftone nos quatro cantos, mais forte no superior direito e no inferior esquerdo.
  drawHalftone(context, inner.x + inner.width, inner.y, 840)
  drawHalftone(context, inner.x, inner.y + inner.height, 840)
  drawHalftone(context, inner.x, inner.y, 400)
  drawHalftone(context, inner.x + inner.width, inner.y + inner.height, 400)

  context.restore()
}

// ---------------------------------------------------------------------------------------------
// Cabeçalho

function drawPill(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  context.save()
  context.shadowColor = 'rgba(0, 0, 0, 0.12)'
  context.shadowBlur = 10
  context.shadowOffsetY = 3
  context.beginPath()
  context.roundRect(x, y, width, height, height / 2)
  context.fillStyle = '#fff'
  context.fill()
  context.restore()
}

function drawHeader(context: CanvasRenderingContext2D, team: Team, logo: HTMLImageElement | null) {
  const top = FRAME + PADDING

  // Logo: pokébola branca sobre um círculo escuro (como no Header do app) e o nome.
  context.font = font(700, 26)
  const brand = 'PokeSearch'
  const logoHeight = 60
  const logoWidth = 8 + 46 + 12 + context.measureText(brand).width + 22
  drawPill(context, CONTENT_LEFT, top, logoWidth, logoHeight)
  context.beginPath()
  context.arc(CONTENT_LEFT + 8 + 23, top + logoHeight / 2, 23, 0, Math.PI * 2)
  context.fillStyle = TEXT
  context.fill()
  if (logo) context.drawImage(logo, CONTENT_LEFT + 8 + 5, top + logoHeight / 2 - 18, 36, 36)
  context.fillStyle = TEXT
  context.textAlign = 'left'
  context.textBaseline = 'middle'
  context.fillText(brand, CONTENT_LEFT + 8 + 46 + 12, top + logoHeight / 2 + 1)

  // Quantidade de Pokémon à direita.
  context.font = font(700, 22)
  const count = `${team.pokemons.length}/${MAX_TEAM_SIZE} Pokémon`
  const countWidth = context.measureText(count).width + 40
  drawPill(context, WIDTH - CONTENT_LEFT - countWidth, top + 8, countWidth, 44)
  context.fillStyle = 'rgba(0, 0, 0, 0.6)'
  context.textAlign = 'center'
  context.fillText(count, WIDTH - CONTENT_LEFT - countWidth / 2, top + 31)
}

// ---------------------------------------------------------------------------------------------
// Vagas

let pokeballCache: HTMLCanvasElement | null = null

/** Pokébola preta (metade de cima, metade de baixo e o botão), desenhada uma vez. */
function getPokeballShape() {
  if (pokeballCache) return pokeballCache
  const size = 512
  const radius = size / 2
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')!
  context.fillStyle = '#000'
  context.beginPath()
  context.arc(radius, radius, radius, 0, Math.PI * 2)
  context.fill()
  // Recorta a faixa do meio e o anel em volta do botão.
  context.globalCompositeOperation = 'destination-out'
  context.fillRect(0, radius - size * 0.045, size, size * 0.09)
  context.beginPath()
  context.arc(radius, radius, radius * 0.36, 0, Math.PI * 2)
  context.fill()
  context.globalCompositeOperation = 'source-over'
  context.beginPath()
  context.arc(radius, radius, radius * 0.22, 0, Math.PI * 2)
  context.fill()
  pokeballCache = canvas
  return canvas
}

type ChipOptions = {
  caption: string
  value: string
  align: 'left' | 'right'
  icon?: HTMLImageElement | null
}

const CHIP_HEIGHT = 50
const CHIP_MAX_WIDTH = 160

/** Atributo em volta do sprite: legenda pequena em cima e o valor embaixo. */
function drawChip(context: CanvasRenderingContext2D, x: number, y: number, chip: ChipOptions) {
  const iconSpace = chip.icon ? 34 : 0
  context.font = font(700, 17)
  const value = fitText(context, chip.value, CHIP_MAX_WIDTH - 24 - iconSpace)
  const valueWidth = context.measureText(value).width
  context.font = font(700, 11)
  const captionWidth = context.measureText(chip.caption.toUpperCase()).width
  const width = Math.max(valueWidth, captionWidth) + 24 + iconSpace
  const left = chip.align === 'left' ? x : x - width

  context.save()
  context.shadowColor = 'rgba(0, 0, 0, 0.1)'
  context.shadowBlur = 8
  context.shadowOffsetY = 2
  context.beginPath()
  context.roundRect(left, y, width, CHIP_HEIGHT, 16)
  context.fillStyle = 'rgba(255, 255, 255, 0.92)'
  context.fill()
  context.restore()

  if (chip.icon) {
    context.imageSmoothingEnabled = false
    context.drawImage(chip.icon, left + 6, y + (CHIP_HEIGHT - 32) / 2, 32, 32)
    context.imageSmoothingEnabled = true
  }
  const textLeft = left + 12 + iconSpace
  context.textAlign = 'left'
  context.textBaseline = 'alphabetic'
  context.font = font(700, 11)
  context.fillStyle = 'rgba(0, 0, 0, 0.45)'
  context.fillText(chip.caption.toUpperCase(), textLeft, y + 19)
  context.font = font(700, 17)
  context.fillStyle = TEXT
  context.fillText(value, textLeft, y + 39)
}

const BADGE_SIZE = 38

/** Círculo branco com sombra leve, base dos selos de sexo e shiny. */
function drawBadge(context: CanvasRenderingContext2D, centerX: number, centerY: number) {
  context.save()
  context.shadowColor = 'rgba(0, 0, 0, 0.12)'
  context.shadowBlur = 6
  context.shadowOffsetY = 2
  context.beginPath()
  context.arc(centerX, centerY, BADGE_SIZE / 2, 0, Math.PI * 2)
  context.fillStyle = '#fff'
  context.fill()
  context.restore()
}

/**
 * Símbolo de sexo desenhado com traços (a fonte do app não tem ♂/♀ e a substituta sai fina):
 * círculo com seta para cima à direita (macho) ou com cruz embaixo (fêmea).
 */
function drawGender(context: CanvasRenderingContext2D, centerX: number, centerY: number, gender: Gender) {
  context.save()
  context.lineWidth = 3.5
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.beginPath()
  if (gender === 'male') {
    context.strokeStyle = '#3B82F6'
    const circleX = centerX - 3
    const circleY = centerY + 3
    context.arc(circleX, circleY, 7.5, 0, Math.PI * 2)
    const startX = circleX + 5.3
    const startY = circleY - 5.3
    const tipX = centerX + 9
    const tipY = centerY - 9
    context.moveTo(startX, startY)
    context.lineTo(tipX, tipY)
    context.moveTo(tipX - 7, tipY)
    context.lineTo(tipX, tipY)
    context.lineTo(tipX, tipY + 7)
  } else {
    context.strokeStyle = '#E12C6A'
    const circleY = centerY - 4
    context.arc(centerX, circleY, 7.5, 0, Math.PI * 2)
    context.moveTo(centerX, circleY + 7.5)
    context.lineTo(centerX, centerY + 12)
    context.moveTo(centerX - 5, centerY + 8)
    context.lineTo(centerX + 5, centerY + 8)
  }
  context.stroke()
  context.restore()
}

/** Estrela dourada de shiny. */
function drawShiny(context: CanvasRenderingContext2D, centerX: number, centerY: number) {
  drawBadge(context, centerX, centerY)
  context.beginPath()
  for (let point = 0; point < 10; point++) {
    const radius = point % 2 === 0 ? 11 : 4.8
    const angle = -Math.PI / 2 + (point * Math.PI) / 5
    const pointX = centerX + Math.cos(angle) * radius
    const pointY = centerY + 1 + Math.sin(angle) * radius
    if (point === 0) context.moveTo(pointX, pointY)
    else context.lineTo(pointX, pointY)
  }
  context.closePath()
  context.fillStyle = '#F5B70A'
  context.fill()
}

/**
 * Linha abaixo do nome: tipos (com borda branca), nível e shiny, centralizados.
 * Cada item tem a mesma altura (BADGE_SIZE) para ficarem alinhados.
 */
function drawInfoRow(
  context: CanvasRenderingContext2D,
  member: TeamMember,
  images: MemberImages,
  centerX: number,
  top: number,
) {
  const gap = 8
  const middleY = top + BADGE_SIZE / 2
  const items: { width: number; draw: (left: number) => void }[] = []

  member.types.forEach((type, index) => {
    items.push({
      width: BADGE_SIZE,
      draw(left) {
        const typeCenterX = left + BADGE_SIZE / 2
        // Borda branca: círculo branco um pouco maior atrás do ícone.
        drawBadge(context, typeCenterX, middleY)
        const iconSize = BADGE_SIZE - 6
        const icon = images.types[index]
        if (icon) {
          context.drawImage(icon, typeCenterX - iconSize / 2, middleY - iconSize / 2, iconSize, iconSize)
        } else {
          context.beginPath()
          context.arc(typeCenterX, middleY, iconSize / 2, 0, Math.PI * 2)
          context.fillStyle = getTypeColor(type)
          context.fill()
        }
      },
    })
  })

  if (member.level !== undefined) {
    context.font = font(800, 18)
    const label = `Lv. ${member.level}`
    const width = context.measureText(label).width + 28
    items.push({
      width,
      draw(left) {
        drawPill(context, left, top, width, BADGE_SIZE)
        context.font = font(800, 18)
        context.fillStyle = TEXT
        context.textAlign = 'center'
        context.textBaseline = 'middle'
        context.fillText(label, left + width / 2, middleY + 1)
      },
    })
  }

  if (member.shiny) {
    items.push({ width: BADGE_SIZE, draw: (left) => drawShiny(context, left + BADGE_SIZE / 2, middleY) })
  }

  const totalWidth = items.reduce((sum, item) => sum + item.width, 0) + gap * (items.length - 1)
  let left = centerX - totalWidth / 2
  for (const item of items) {
    item.draw(left)
    left += item.width + gap
  }
}

function drawMember(
  context: CanvasRenderingContext2D,
  member: TeamMember,
  images: MemberImages,
  x: number,
  y: number,
) {
  const centerX = x + SLOT_WIDTH / 2
  const inner = SLOT_WIDTH - 40

  // Sprite sobre a pokébola preta transparente.
  const spriteCenterY = y + SPRITE_CENTER
  drawSlotPokeball(context, centerX, spriteCenterY, 0.1)
  if (images.sprite) {
    context.save()
    context.shadowColor = 'rgba(0, 0, 0, 0.25)'
    context.shadowBlur = 16
    context.shadowOffsetY = 8
    context.drawImage(
      images.sprite,
      centerX - SPRITE_SIZE / 2,
      spriteCenterY - SPRITE_SIZE / 2,
      SPRITE_SIZE,
      SPRITE_SIZE,
    )
    context.restore()
  }

  // Atributos escolhidos nos cantos em volta do sprite.
  const chipTop = spriteCenterY - 150
  const chipBottom = spriteCenterY + 95
  const left = x + 16
  const right = x + SLOT_WIDTH - 16
  if (member.ability) {
    drawChip(context, left, chipTop, { caption: 'Ability', value: formatSlug(member.ability), align: 'left' })
  }
  if (member.nature) {
    drawChip(context, right, chipTop, { caption: 'Nature', value: formatSlug(member.nature), align: 'right' })
  }
  if (member.item) {
    drawChip(context, left, chipBottom, { caption: 'Item', value: member.item.name, align: 'left', icon: images.item })
  }
  const totalEvs = Object.values(member.evs ?? {}).reduce<number>((sum, value) => sum + (value ?? 0), 0)
  if (totalEvs > 0) {
    drawChip(context, right, chipBottom, { caption: 'EVs', value: `${totalEvs}/510`, align: 'right' })
  }

  // Nome (ou apelido com a espécie) e tipos.
  const species = formatSlug(member.name)
  let cursor = y + SPRITE_CENTER + 195
  context.textAlign = 'center'
  context.textBaseline = 'alphabetic'
  context.font = font(800, 32)
  context.fillStyle = TEXT
  // Com sexo, o símbolo fica logo depois do nome e o conjunto continua centralizado.
  const genderSpace = member.gender ? 32 : 0
  const displayName = fitText(context, member.nickname || species, inner - genderSpace)
  const nameWidth = context.measureText(displayName).width
  const nameLeft = centerX - (nameWidth + genderSpace) / 2
  context.textAlign = 'left'
  context.fillText(displayName, nameLeft, cursor)
  context.textAlign = 'center'
  if (member.gender) drawGender(context, nameLeft + nameWidth + genderSpace / 2 + 4, cursor - 11, member.gender)
  if (member.nickname) {
    cursor += 26
    context.font = font(500, 18)
    context.fillStyle = 'rgba(0, 0, 0, 0.5)'
    context.fillText(fitText(context, species, inner), centerX, cursor)
  }
  cursor += 14

  drawInfoRow(context, member, images, centerX, cursor)

  // Golpes em duas colunas no pé do card.
  const moves = (member.moves ?? []).filter(Boolean)
  if (moves.length > 0) {
    const pillHeight = 32
    const pillGap = 6
    const pillWidth = (SLOT_WIDTH - 32 - pillGap) / 2
    const rows = Math.ceil(moves.length / 2)
    const movesTop = y + SLOT_HEIGHT - 14 - rows * pillHeight - (rows - 1) * pillGap
    moves.forEach((move, index) => {
      const pillX = x + 16 + (index % 2) * (pillWidth + pillGap)
      const pillY = movesTop + Math.floor(index / 2) * (pillHeight + pillGap)
      context.beginPath()
      context.roundRect(pillX, pillY, pillWidth, pillHeight, pillHeight / 2)
      context.fillStyle = 'rgba(255, 255, 255, 0.85)'
      context.fill()
      context.font = font(600, 16)
      context.fillStyle = 'rgba(0, 0, 0, 0.7)'
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillText(fitText(context, formatSlug(move), pillWidth - 20), pillX + pillWidth / 2, pillY + pillHeight / 2 + 1)
    })
  }
}

function drawSlotPokeball(context: CanvasRenderingContext2D, centerX: number, centerY: number, alpha: number) {
  context.save()
  context.globalAlpha = alpha
  context.drawImage(
    getPokeballShape(),
    centerX - POKEBALL_SIZE / 2,
    centerY - POKEBALL_SIZE / 2,
    POKEBALL_SIZE,
    POKEBALL_SIZE,
  )
  context.restore()
}

/** Vaga vazia: só a pokébola, mais apagada, no lugar do Pokémon. */
function drawEmptySlot(context: CanvasRenderingContext2D, x: number, y: number) {
  drawSlotPokeball(context, x + SLOT_WIDTH / 2, y + SPRITE_CENTER, 0.05)
}

// ---------------------------------------------------------------------------------------------

// ---------------------------------------------------------------------------------------------
// Rodapé

/** Endereço do site, escrito na base da imagem. */
const SITE_URL = 'https://hudsonthiago.github.io/pokeSearch/'
const FOOTER_HEIGHT = 34
/** Distância do card até a moldura branca (os golpes da última fileira ficam ~20px acima). */
const FOOTER_BOTTOM_SPACE = 22

/** Card preto translúcido com o endereço do site em branco, centralizado na base. */
function drawFooter(context: CanvasRenderingContext2D) {
  context.font = font(600, 16)
  const width = context.measureText(SITE_URL).width + 32
  const left = (WIDTH - width) / 2
  const top = HEIGHT - FRAME - FOOTER_BOTTOM_SPACE - FOOTER_HEIGHT

  context.beginPath()
  context.roundRect(left, top, width, FOOTER_HEIGHT, FOOTER_HEIGHT / 2)
  context.fillStyle = 'rgba(0, 0, 0, 0.35)'
  context.fill()

  context.fillStyle = '#fff'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(SITE_URL, WIDTH / 2, top + FOOTER_HEIGHT / 2 + 1)
}

/** Desenha o time e devolve o PNG. */
export async function createTeamImage(team: Team): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas unavailable')

  // Garante que a fonte do app já carregou antes de medir e desenhar os textos.
  await Promise.all([800, 700, 600, 500].map((weight) => document.fonts.load(font(weight, 20)))).catch(
    () => undefined,
  )
  const [logo, images] = await Promise.all([
    loadImage(pokeballIcon),
    Promise.all(team.pokemons.map(loadMemberImages)),
  ])

  drawBackground(context, team)
  drawHeader(context, team, logo)

  const gridTop = FRAME + PADDING + HEADER_HEIGHT
  for (let index = 0; index < MAX_TEAM_SIZE; index++) {
    const x = CONTENT_LEFT + (index % COLUMNS) * (SLOT_WIDTH + GAP)
    const y = gridTop + Math.floor(index / COLUMNS) * (SLOT_HEIGHT + ROW_GAP)
    const member = team.pokemons[index]
    if (member) drawMember(context, member, images[index], x, y)
    else drawEmptySlot(context, x, y)
  }

  drawFooter(context)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Failed to generate the PNG'))), 'image/png')
  })
}

/** Nome do arquivo sem acentos nem símbolos: "Time Água!" → "time-agua". */
function toFileName(name: string) {
  const slug = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `${slug || 'team'}.png`
}

/** Gera o PNG do time e inicia o download. */
export async function downloadTeamImage(team: Team) {
  const blob = await createTeamImage(team)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = toFileName(team.name)
  document.body.append(link)
  link.click()
  link.remove()
  // Dá tempo do navegador começar o download antes de liberar a URL.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
