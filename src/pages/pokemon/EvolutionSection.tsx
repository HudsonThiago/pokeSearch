import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Footprints,
  Gem,
  Heart,
  HeartHandshake,
  MapPin,
  Mars,
  Moon,
  RotateCcw,
  Scale,
  Sparkles,
  Sun,
  Sunset,
  Swords,
  Users,
  Venus,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { tv } from 'tailwind-variants'
import pokeballIcon from '@/assets/images/pokeball.svg'
import { DetailSection } from '@/components/components/DetailSection'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import {
  getEvolutionRequirements,
  type EvolutionRequirement,
  type EvolutionRequirementIcon,
} from '@/lib/evolution'
import { getTypeIcon } from '@/lib/pokemonTypes'
import type { EvolutionNode } from '@/services/evolution'

const evolution = tv({
  slots: {
    empty: 'text-sm text-muted-foreground',
    // Cada Pokémon com as evoluções dele embaixo, de cima para baixo.
    node: 'flex flex-col items-center',
    // Uma evolução: a seta e o Pokémon. A seta estica para todas as opções de um
    // carrossel terem a mesma altura, com o Pokémon sempre na mesma posição.
    branch: 'flex h-full w-44 flex-col items-center',
    pokemon:
      'group flex flex-col items-center gap-1 rounded-3xl p-1 text-center outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
    imageWrapper: 'relative flex size-28 items-center justify-center',
    // A pokébola (SVG) vira máscara de um fundo preto translúcido; mais escura no atual.
    pokeball:
      'absolute inset-0 bg-black/8 mask-contain mask-center mask-no-repeat transition duration-300 group-hover:rotate-45 group-aria-[current=page]:bg-black/20',
    image:
      'relative size-24 object-contain drop-shadow-md transition duration-300 group-hover:scale-105',
    name: 'max-w-40 truncate text-sm font-semibold capitalize',
    currentTag: 'text-[11px] font-semibold text-muted-foreground',
    // Seta de transição: linha, método evolutivo no meio e a ponta embaixo.
    arrow: 'flex flex-1 flex-col items-center pt-1 pb-2',
    arrowLine: 'min-h-3 w-0.5 flex-1 rounded-full bg-black/15',
    arrowHead: '-mt-2 size-5 shrink-0 text-black/30',
    method: 'flex w-full flex-col gap-1.5 rounded-2xl bg-white px-3 py-2 shadow-xs',
    requirement: 'flex items-center gap-2 text-left text-xs leading-tight font-semibold',
    requirementIcon:
      'flex size-7 shrink-0 items-center justify-center rounded-full bg-black/5 text-foreground/70 [&_svg]:size-4',
    requirementSprite: 'size-7 [image-rendering:pixelated]',
    requirementTypeIcon: 'size-5 rounded-full',
    // Evoluções de uma mesma camada (ex.: Eevee): até 3 por vez, lado a lado.
    carousel: 'flex flex-col items-center',
    // Grade: setas nas pontas, uma coluna por posição; embaixo, as próximas camadas.
    carouselGrid: 'grid items-start gap-x-2',
    carouselButtonCell: 'row-start-1 self-center',
    dotsCell: 'col-span-full row-start-2 py-2',
    descendants: 'row-start-3 flex flex-col items-center',
    // Em cada posição todas as opções ficam empilhadas na mesma célula, só uma visível:
    // a maior define a altura, então os Pokémon não mudam de lugar ao passar.
    slides: 'row-start-1 grid',
    slide:
      'col-start-1 row-start-1 transition-opacity duration-200 data-[active=false]:invisible data-[active=false]:opacity-0',
    carouselButton:
      'flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-black/60 shadow-xs transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
    dots: 'flex flex-wrap justify-center gap-1.5',
    dot: 'size-2 cursor-pointer rounded-full bg-black/15 transition outline-none hover:bg-black/30 focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=true]:w-5 aria-[current=true]:bg-foreground',
  },
})

const styles = evolution()

const pokeballMask: CSSProperties = { maskImage: `url("${pokeballIcon}")` }

const ITEM_SPRITES_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items'

// Subir de nível usa a imagem do Rare Candy (o item que sobe um nível), em RequirementIcon.
const requirementIcons: Record<string, ReactNode> = {
  trade: <ArrowLeftRight />,
  friendship: <Heart />,
  affection: <HeartHandshake />,
  beauty: <Sparkles />,
  day: <Sun />,
  night: <Moon />,
  dusk: <Sunset />,
  move: <Swords />,
  location: <MapPin />,
  female: <Venus />,
  male: <Mars />,
  rain: <CloudRain />,
  party: <Users />,
  stats: <Scale />,
  'upside-down': <RotateCcw />,
  steps: <Footprints />,
  damage: <Zap />,
  special: <Sparkles />,
}

/** Imagem do item; se o item não tiver imagem, mostra um ícone no lugar. */
function ItemSprite({ slug }: { slug: string }) {
  const [hasError, setHasError] = useState(false)

  if (hasError) return <Gem />

  return (
    <img
      src={`${ITEM_SPRITES_URL}/${slug}.png`}
      alt=""
      loading="lazy"
      className={styles.requirementSprite()}
      onError={() => setHasError(true)}
    />
  )
}

function RequirementIcon({ icon }: { icon: EvolutionRequirementIcon }) {
  if (icon.kind === 'item') return <ItemSprite slug={icon.slug} />
  if (icon.kind === 'level') return <ItemSprite slug="rare-candy" />

  if (icon.kind === 'type') {
    const typeIcon = getTypeIcon(icon.type)
    return typeIcon ? (
      <img src={typeIcon} alt="" className={styles.requirementTypeIcon()} />
    ) : (
      <Sparkles />
    )
  }

  return requirementIcons[icon.kind]
}

/** Seta entre dois estágios, com o método evolutivo (ícones e texto) no meio. */
function EvolutionArrow({ requirements }: { requirements: EvolutionRequirement[] }) {
  return (
    <div className={styles.arrow()}>
      <span className={styles.arrowLine()} aria-hidden />
      <ul className={styles.method()} aria-label="How it evolves">
        {requirements.map((requirement) => (
          <li key={requirement.label} className={styles.requirement()}>
            <span className={styles.requirementIcon()} aria-hidden>
              <RequirementIcon icon={requirement.icon} />
            </span>
            {requirement.label}
          </li>
        ))}
      </ul>
      <span className={styles.arrowLine()} aria-hidden />
      <ChevronDown className={styles.arrowHead()} aria-hidden />
    </div>
  )
}

function EvolutionPokemon({ node, isCurrent }: { node: EvolutionNode; isCurrent: boolean }) {
  const name = node.name.replaceAll('-', ' ')

  return (
    <Link
      to={`/pokemon/${node.id}`}
      className={styles.pokemon()}
      aria-current={isCurrent ? 'page' : undefined}
    >
      <span className={styles.imageWrapper()}>
        <span className={styles.pokeball()} style={pokeballMask} aria-hidden />
        <img src={node.imageUrl} alt={name} loading="lazy" className={styles.image()} />
      </span>
      <span className={styles.name()} title={name}>
        {name}
      </span>
      {/* Sempre ocupa o espaço, para os Pokémon de um carrossel ficarem na mesma altura. */}
      <span className={styles.currentTag({ className: isCurrent ? '' : 'invisible' })} aria-hidden={!isCurrent}>
        You are here
      </span>
    </Link>
  )
}

/** Se o Pokémon atual está neste ramo da cadeia (no próprio nó ou em uma evolução dele). */
function containsSpecies(node: EvolutionNode, speciesId: number): boolean {
  return node.speciesId === speciesId || node.evolvesTo.some((child) => containsSpecies(child, speciesId))
}

type TreeProps = { node: EvolutionNode; currentSpeciesId: number }

/** Uma evolução: a seta com o método evolutivo e o Pokémon. */
function EvolutionBranch({ node, currentSpeciesId }: TreeProps) {
  return (
    <div className={styles.branch()}>
      {node.condition && <EvolutionArrow requirements={getEvolutionRequirements(node.condition)} />}
      <EvolutionPokemon node={node} isCurrent={node.speciesId === currentSpeciesId} />
    </div>
  )
}

/** Quantas evoluções da mesma camada aparecem de uma vez: 3 a partir do sm, 1 no celular. */
const VISIBLE_WIDE = 3
const VISIBLE_NARROW = 1

/**
 * Evoluções de uma mesma camada, até 3 por vez. Quando há mais do que cabe, as setas passam
 * de uma em uma e, depois da última, voltam para a primeira. Começa no ramo do Pokémon atual.
 */
function EvolutionCarousel({ node, currentSpeciesId }: TreeProps) {
  const options = node.evolvesTo
  const isWide = useMediaQuery('(min-width: 640px)')
  const visibleCount = Math.min(isWide ? VISIBLE_WIDE : VISIBLE_NARROW, options.length)
  const hasControls = options.length > visibleCount

  // Começa com o ramo do Pokémon atual no meio das posições visíveis.
  const [start, setStart] = useState(() => {
    const current = Math.max(0, options.findIndex((child) => containsSpecies(child, currentSpeciesId)))
    const offset = Math.floor((visibleCount - 1) / 2)
    return (current - offset + options.length) % options.length
  })
  // Sem setas (todas cabem), a primeira posição é sempre a primeira opção.
  const first = hasControls ? start : 0
  const visible = Array.from({ length: visibleCount }, (_, position) => (first + position) % options.length)

  function move(step: 1 | -1) {
    setStart((current) => (current + step + options.length) % options.length)
  }

  const columns = `repeat(${visibleCount}, 11rem)`
  const gridStyle: CSSProperties = {
    gridTemplateColumns: hasControls ? `auto ${columns} auto` : columns,
  }

  return (
    <div className={styles.carousel()} role="group" aria-roledescription="carrossel" aria-label="Evolutions">
      <div className={styles.carouselGrid()} style={gridStyle}>
        {hasControls && (
          <div className={styles.carouselButtonCell()}>
            <button
              type="button"
              className={styles.carouselButton()}
              aria-label="Previous evolution"
              onClick={() => move(-1)}
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>
        )}

        {visible.map((optionIndex, position) => (
          <div key={position} className={styles.slides()} aria-live="polite">
            {options.map((child, index) => {
              const isActive = index === optionIndex
              return (
                <div
                  key={child.id}
                  className={styles.slide()}
                  data-active={isActive}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${options.length}`}
                >
                  <EvolutionBranch node={child} currentSpeciesId={currentSpeciesId} />
                </div>
              )
            })}
          </div>
        ))}

        {hasControls && (
          <div className={styles.carouselButtonCell()}>
            <button
              type="button"
              className={styles.carouselButton()}
              aria-label="Next evolution"
              onClick={() => move(1)}
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        )}

        {hasControls && (
          <div className={styles.dotsCell()}>
            <div className={styles.dots()}>
              {options.map((child, index) => (
                <button
                  key={child.id}
                  type="button"
                  className={styles.dot()}
                  aria-label={`Start at ${child.name.replaceAll('-', ' ')}`}
                  aria-current={visible.includes(index)}
                  onClick={() => setStart(index)}
                />
              ))}
            </div>
          </div>
        )}

        {/* As próximas camadas de cada evolução visível, embaixo dela. A key reinicia os
            carrosséis de baixo ao trocar a evolução da posição. */}
        {visible.map((optionIndex, position) => (
          <div
            key={options[optionIndex].id}
            className={styles.descendants()}
            style={{ gridColumnStart: position + (hasControls ? 2 : 1) }}
          >
            <EvolutionDescendants node={options[optionIndex]} currentSpeciesId={currentSpeciesId} />
          </div>
        ))}
      </div>

    </div>
  )
}

/** As evoluções de um Pokémon, camada por camada. */
function EvolutionDescendants({ node, currentSpeciesId }: TreeProps) {
  if (node.evolvesTo.length === 0) return null

  if (node.evolvesTo.length > 1) {
    return <EvolutionCarousel node={node} currentSpeciesId={currentSpeciesId} />
  }

  const [child] = node.evolvesTo
  return (
    <>
      <EvolutionBranch node={child} currentSpeciesId={currentSpeciesId} />
      <EvolutionDescendants node={child} currentSpeciesId={currentSpeciesId} />
    </>
  )
}

function EvolutionTree({ node, currentSpeciesId }: TreeProps) {
  return (
    <div className={styles.node()}>
      <EvolutionPokemon node={node} isCurrent={node.speciesId === currentSpeciesId} />
      <EvolutionDescendants node={node} currentSpeciesId={currentSpeciesId} />
    </div>
  )
}

export function EvolutionSection({
  chain,
  currentSpeciesId,
}: {
  chain: EvolutionNode
  currentSpeciesId: number
}) {
  return (
    <DetailSection title="Evolution">
      {chain.evolvesTo.length === 0 ? (
        <p className={styles.empty()}>This Pokémon does not evolve.</p>
      ) : (
        <EvolutionTree node={chain} currentSpeciesId={currentSpeciesId} />
      )}
    </DetailSection>
  )
}
