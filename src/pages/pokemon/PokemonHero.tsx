import { useEffect, useRef, useState, type AnimationEvent, type CSSProperties } from 'react'
import { Heart, Layers, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { tv } from 'tailwind-variants'
import { NavigationArrow } from '@/components/components/NavigationArrow'
import { TypeBadge } from '@/components/components/TypeBadge'
import { PokemonVarietiesModal } from '@/components/modals/PokemonVarietiesModal'
import { useKeyboardShortcuts, useNavigationShortcuts } from '@/hooks/useKeyboardShortcuts'
import { useFavorites } from '@/hooks/useFavorites'
import { usePreference } from '@/hooks/usePreference'
import { toggleFavorite } from '@/lib/favorites'
import { createHalftoneDataUrl } from '@/lib/halftone'
import { formatPokemonNumber } from '@/lib/pokemonStats'
import { mutedPreference, shinyPreference } from '@/lib/preferences'
import { playShinySound } from '@/lib/shinySound'
import type { PokemonDetails } from '@/services/pokemon'

const hero = tv({
  slots: {
    root: 'flex flex-col items-center gap-4 text-center',
    number: 'text-lg font-bold text-black/55',
    stage: 'relative flex w-full max-w-xl items-center justify-center',
    // Área quadrada da imagem; o halftone fica atrás, um pouco maior que ela.
    // @container: as partículas do shiny se afastam em cqw (proporcional à área).
    picture: 'relative aspect-square w-60 @container sm:w-80',
    halftone:
      'pointer-events-none absolute -inset-[15%] rounded-full bg-size-[100%_100%] bg-no-repeat [mask-image:radial-gradient(circle_closest-side,black,transparent)]',
    // Brilho da cor do tipo atrás do halftone.
    glow: 'pointer-events-none absolute -inset-[10%] rounded-full bg-radial from-(--type-color)/45 to-transparent to-70%',
    // Cresce até o tamanho normal e vai do translúcido ao opaco.
    reveal:
      'absolute inset-0 cursor-pointer rounded-full outline-none animate-pokemon-reveal focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default motion-reduce:animate-none',
    image: 'size-full object-contain drop-shadow-lg',
    // Partículas de brilho do shiny, por cima do Pokémon.
    sparkles: 'pointer-events-none absolute inset-0 motion-reduce:hidden',
    // Ponto sem tamanho no centro da imagem que gira: leva a partícula em volta do centro.
    sparkleOrbit: 'absolute top-1/2 left-1/2 size-0 animate-shiny-orbit',
    // Sai do centro até a borda. O brilho em volta fica aqui: o clip-path da estrela cortaria a sombra.
    sparkle: 'absolute top-0 left-0 drop-shadow-[0_0_6px_var(--glow)] animate-shiny-sparkle',
    // Estrela central: maior, faz um arco em volta do centro em vez de sair para a borda.
    // Estrelas em arco (a central e as menores): um ponto sem tamanho no centro gira e leva a
    // estrela e o rastro dela, de cima até a esquerda no sentido horário.
    arcOrbit: 'absolute top-1/2 left-1/2 size-0 animate-shiny-center-orbit',
    arcStar:
      'absolute top-0 left-0 drop-shadow-[0_0_var(--glow-size)_var(--glow)] animate-shiny-center-star',
    // Rastro: bolinhas brancas que seguem o mesmo arco um pouco atrás.
    trailPoint: 'absolute top-0 left-0 animate-shiny-center-star',
    trailDot: 'block size-full rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]',
    // Estrela de 4 pontas; a cor vem de --color.
    sparkleStar:
      'block size-full bg-(--color) [clip-path:polygon(50%_0,62%_38%,100%_50%,62%_62%,50%_100%,38%_62%,0_50%,38%_38%)]',
    // Cópia branca por cima da imagem que some aos poucos: do branco até a cor normal.
    whiteOverlay:
      'pointer-events-none absolute inset-0 size-full object-contain brightness-0 invert animate-pokemon-whiten motion-reduce:hidden',
    actions: 'flex items-center gap-3',
    action:
      'flex size-11 cursor-pointer items-center justify-center rounded-full bg-white text-black/60 shadow-xs transition outline-none hover:text-foreground hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-5',
    name: 'text-3xl font-bold capitalize sm:text-4xl',
    types: 'flex flex-wrap justify-center gap-2',
    description: 'max-w-xl text-base leading-relaxed text-muted-foreground',
  },
  variants: {
    favorite: { true: { action: 'text-[#E12C6A] hover:text-[#E12C6A] [&_svg]:fill-current' } },
    shiny: { true: { action: 'text-[#E5B800] hover:text-[#E5B800] [&_svg]:fill-current' } },
  },
})

const halftoneStyle: CSSProperties = {
  backgroundImage: createHalftoneDataUrl({ maxDotScale: 1, opacity: 0.14 }),
}

/** Cores das partículas e o brilho em volta de cada uma (o do branco é azulado para aparecer no fundo claro). */
const sparkleColors = {
  yellow: { color: '#FFF1A8', glow: 'rgba(255, 204, 51, 0.9)' },
  white: { color: '#FFFFFF', glow: 'rgba(150, 190, 255, 0.85)' },
  blue: { color: '#BDE4FF', glow: 'rgba(80, 165, 255, 0.85)' },
}

/**
 * Partículas do brilho: ângulo de saída (graus), raio do círculo até onde cada uma vai
 * (% da largura da área da imagem), tamanho (px), atraso (s) e cor.
 * Os atrasos começam perto do fim da entrada do Pokémon.
 */
const sparkles = [
  { angle: 0, radius: 50, size: 24, delay: 0.45, tone: 'yellow' },
  { angle: 45, radius: 32, size: 16, delay: 0.65, tone: 'white' },
  { angle: 90, radius: 44, size: 20, delay: 0.5, tone: 'blue' },
  { angle: 135, radius: 54, size: 22, delay: 0.55, tone: 'white' },
  { angle: 180, radius: 38, size: 18, delay: 0.45, tone: 'yellow' },
  { angle: 225, radius: 52, size: 20, delay: 0.6, tone: 'blue' },
  { angle: 270, radius: 30, size: 14, delay: 0.7, tone: 'white' },
  { angle: 315, radius: 46, size: 18, delay: 0.5, tone: 'yellow' },
] as const

/** Quando a primeira estrela aparece (s): o som de brilho toca junto. */
const FIRST_SPARKLE_DELAY = Math.min(...sparkles.map(({ delay }) => delay))

type ArcStarConfig = {
  /** Raio do arco (% da área da imagem). */
  radius: number
  size: number
  /** Atraso (s) e duração do arco (s): quanto maior a duração, mais devagar gira. */
  delay: number
  duration: number
  color: string
  glow: string
  glowSize: number
  /** Rastro: quantas bolinhas e o tamanho da primeira (px); as outras vão diminuindo. */
  trail: { count: number; size: number }
}

/**
 * Estrelas em arco: a central (grande e dourada) e duas brancas menores, cada uma com o próprio
 * raio e a própria velocidade. As menores giram um pouco mais devagar e têm o rastro menor.
 */
const arcStars: ArcStarConfig[] = [
  {
    radius: 40,
    size: 56,
    delay: 0.4,
    duration: 1.3,
    color: '#FFF8D6',
    glow: 'rgba(255, 214, 64, 0.95)',
    glowSize: 12,
    trail: { count: 12, size: 18 },
  },
  {
    radius: 50,
    size: 22,
    delay: 0.45,
    duration: 1.55,
    color: '#FFFFFF',
    glow: 'rgba(150, 190, 255, 0.9)',
    glowSize: 6,
    trail: { count: 8, size: 10 },
  },
  {
    radius: 29,
    size: 16,
    delay: 0.5,
    duration: 1.75,
    color: '#FFFFFF',
    glow: 'rgba(150, 190, 255, 0.9)',
    glowSize: 6,
    trail: { count: 7, size: 8 },
  },
]

/**
 * Bolinhas do rastro: cada uma segue o arco um pouco mais atrasada (s), menor (px) e mais
 * apagada, então o rastro vai afinando até sumir.
 */
function getTrail({ count, size }: ArcStarConfig['trail']) {
  return Array.from({ length: count }, (_, index) => {
    const progress = (index + 1) / count
    return {
      lag: (index + 1) * 0.022,
      size: Math.max(2, Math.round(size * (1 - progress * 0.8))),
      opacity: 0.85 - progress * 0.75,
    }
  })
}

/** Uma estrela que gira em arco em volta do centro, com o rastro branco atrás. */
function ArcStar({ radius, size, delay, duration, color, glow, glowSize, trail }: ArcStarConfig) {
  const styles = hero()
  // Mesma duração no giro e no aparecer/sumir, para a estrela sumir ao chegar na esquerda.
  const timing = (extraDelay = 0): CSSProperties => ({
    animationDelay: `${delay + extraDelay}s`,
    animationDuration: `${duration}s`,
  })
  const starStyle = {
    ...timing(),
    '--radius': `${radius}cqw`,
    '--color': color,
    '--glow': glow,
    '--glow-size': `${glowSize}px`,
    width: size,
    height: size,
  } as CSSProperties

  return (
    <>
      {getTrail(trail).map((point) => {
        const pointStyle = {
          ...timing(point.lag),
          '--radius': `${radius}cqw`,
          width: point.size,
          height: point.size,
        } as CSSProperties

        return (
          <span key={point.lag} className={styles.arcOrbit()} style={timing(point.lag)}>
            <span className={styles.trailPoint()} style={pointStyle}>
              <span className={styles.trailDot()} style={{ opacity: point.opacity }} />
            </span>
          </span>
        )
      })}

      <span className={styles.arcOrbit()} style={timing()}>
        <span className={styles.arcStar()} style={starStyle}>
          <span className={styles.sparkleStar()} />
        </span>
      </span>
    </>
  )
}

function ShinySparkles({ muted }: { muted: boolean }) {
  const styles = hero()

  // Toca o brilho quando as estrelas surgem. Fica com o "mutado" de quando apareceram.
  const mutedRef = useRef(muted)
  useEffect(() => {
    if (mutedRef.current) return
    const timer = window.setTimeout(playShinySound, FIRST_SPARKLE_DELAY * 1000)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className={styles.sparkles()} aria-hidden>
      {arcStars.map((star) => (
        <ArcStar key={star.radius} {...star} />
      ))}

      {sparkles.map(({ angle, radius, size, delay, tone }) => {
        // O giro e a saída usam o mesmo atraso para andarem juntos.
        const orbitStyle = { '--angle': `${angle}deg`, animationDelay: `${delay}s` } as CSSProperties
        const style = {
          '--radius': `${radius}cqw`,
          '--color': sparkleColors[tone].color,
          '--glow': sparkleColors[tone].glow,
          width: size,
          height: size,
          animationDelay: `${delay}s`,
        } as CSSProperties

        return (
          <span key={angle} className={styles.sparkleOrbit()} style={orbitStyle}>
            <span className={styles.sparkle()} style={style}>
              <span className={styles.sparkleStar()} />
            </span>
          </span>
        )
      })}
    </div>
  )
}

type PokemonHeroProps = {
  pokemon: PokemonDetails
  speciesCount: number | null
}

export function PokemonHero({ pokemon, speciesCount }: PokemonHeroProps) {
  const favorites = useFavorites()
  const isMuted = usePreference(mutedPreference)
  // Fica salvo no navegador: o próximo Pokémon já abre em shiny.
  const isShiny = usePreference(shinyPreference)
  const [isVarietiesOpen, setIsVarietiesOpen] = useState(false)
  const cryRef = useRef<HTMLAudioElement | null>(null)

  const isFavorite = favorites.includes(pokemon.id)
  const name = pokemon.name.replaceAll('-', ' ')
  const imageUrl = (isShiny && pokemon.shinyImageUrl) || pokemon.imageUrl
  const hasVarieties = pokemon.varieties.length > 1

  const previousId = pokemon.speciesId > 1 ? pokemon.speciesId - 1 : null
  const nextId =
    speciesCount === null || pokemon.speciesId < speciesCount ? pokemon.speciesId + 1 : null

  // Para o grito ao sair da página ou trocar de Pokémon.
  useEffect(() => () => cryRef.current?.pause(), [pokemon.id])

  const previousTo = previousId ? `/pokemon/${previousId}` : null
  const nextTo = nextId ? `/pokemon/${nextId}` : null
  // A/← e D/→ passam para o Pokémon anterior ou o próximo.
  useNavigationShortcuts(previousTo, nextTo)
  useKeyboardShortcuts([
    { key: 's', ctrl: true, action: () => toggleFavorite(pokemon.id) },
    { key: 'b', ctrl: true, action: () => pokemon.shinyImageUrl && shinyPreference.toggle() },
    { key: 'm', ctrl: true, action: () => handleMuteClick() },
  ])

  const canPlayCry = Boolean(pokemon.cryUrl) && !isMuted

  function playCry() {
    if (!pokemon.cryUrl || isMuted) return

    cryRef.current?.pause()
    const cry = new Audio(pokemon.cryUrl)
    cry.volume = 0.4
    cryRef.current = cry
    // O navegador pode bloquear o som se a página não recebeu nenhum clique ainda.
    cry.play().catch(() => {})
  }

  function handleMuteClick() {
    // Ao mutar, para o grito que estiver tocando.
    if (!isMuted) cryRef.current?.pause()
    mutedPreference.toggle()
  }

  function handleRevealEnd(event: AnimationEvent<HTMLButtonElement>) {
    // A animação da cópia branca também chega aqui (o evento sobe): só vale a do container.
    if (event.target === event.currentTarget) playCry()
  }

  const styles = hero()

  return (
    <section className={styles.root()} aria-label={name}>
      <span className={styles.number()}>{formatPokemonNumber(pokemon.speciesId)}</span>

      <div className={styles.stage()}>
        <NavigationArrow to={previousTo} side="left" label="Previous Pokémon" />

        <div className={styles.picture()}>
          <div className={styles.glow()} />
          <div className={styles.halftone()} style={halftoneStyle} />

          {imageUrl && (
            // A key reinicia a animação a cada Pokémon e ao ligar ou desligar o shiny.
            // Clicar no Pokémon toca o grito de novo.
            <button
              key={`${pokemon.id}-${isShiny}`}
              type="button"
              className={styles.reveal()}
              onAnimationEnd={handleRevealEnd}
              onClick={playCry}
              disabled={!canPlayCry}
              aria-label={`Play the cry of ${name}`}
              title="Play cry"
            >
              <img src={imageUrl} alt={name} className={styles.image()} />
              <img src={imageUrl} alt="" aria-hidden className={styles.whiteOverlay()} />
            </button>
          )}
          {/* Mesma key da imagem: o brilho sai junto com cada entrada em shiny. */}
          {isShiny && pokemon.shinyImageUrl && <ShinySparkles key={pokemon.id} muted={isMuted} />}
        </div>

        <NavigationArrow to={nextTo} side="right" label="Next Pokémon" />
      </div>

      <div className={styles.actions()}>
        <button
          type="button"
          className={styles.action({ favorite: isFavorite })}
          aria-pressed={isFavorite}
          aria-label="Favorite"
          aria-keyshortcuts="Control+S"
          title={`${isFavorite ? 'Remove from favorites' : 'Favorite'} (Ctrl+S)`}
          onClick={() => toggleFavorite(pokemon.id)}
        >
          <Heart />
        </button>

        {pokemon.shinyImageUrl && (
          <button
            type="button"
            className={styles.action({ shiny: isShiny })}
            aria-pressed={isShiny}
            aria-label="Shiny"
            aria-keyshortcuts="Control+B"
            title={`${isShiny ? 'Show normal colors' : 'Show shiny version'} (Ctrl+B)`}
            onClick={shinyPreference.toggle}
          >
            <Sparkles />
          </button>
        )}

        {hasVarieties && (
          <button
            type="button"
            className={styles.action()}
            aria-haspopup="dialog"
            aria-label="Varieties"
            title="Varieties"
            onClick={() => setIsVarietiesOpen(true)}
          >
            <Layers />
          </button>
        )}

        <button
          type="button"
          className={styles.action()}
          aria-pressed={isMuted}
          aria-label="Mute"
          aria-keyshortcuts="Control+M"
          title={`${isMuted ? 'Unmute' : 'Mute'} (Ctrl+M)`}
          onClick={handleMuteClick}
        >
          {isMuted ? <VolumeX /> : <Volume2 />}
        </button>
      </div>

      {hasVarieties && (
        <PokemonVarietiesModal
          open={isVarietiesOpen}
          onOpenChange={setIsVarietiesOpen}
          varieties={pokemon.varieties}
          currentName={pokemon.name}
          speciesId={pokemon.speciesId}
        />
      )}

      <h1 className={styles.name()}>{name}</h1>

      <div className={styles.types()}>
        {pokemon.types.map((type) => (
          <TypeBadge key={type} type={type} size="lg" />
        ))}
      </div>

      {pokemon.description && <p className={styles.description()}>{pokemon.description}</p>}
    </section>
  )
}
