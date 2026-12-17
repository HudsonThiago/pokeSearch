import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { tv, type VariantProps } from 'tailwind-variants'
import pokeballIcon from '@/assets/images/pokeball.svg'
import { createHalftoneDataUrl } from '@/lib/halftone'
import { cn } from '@/lib/utils'

// Card usado nas listagens (Pokémon, itens). A cor do degradê vem de --card-color.

// Desktop (a partir do sm): paralelogramo mais alto que largo, com o nome embaixo.
const desktopCard = tv({
  slots: {
    root: 'group hidden flex-col gap-3 px-3 sm:flex',
    frame: 'relative aspect-[3/4] w-full',
    // Degradê de cima para baixo com a cor do card (--card-color).
    shape:
      'absolute inset-0 overflow-hidden rounded-2xl bg-white bg-linear-to-b from-(--card-color)/50 to-white to-85% shadow-xs transition group-hover:shadow-md -skew-x-6',
    // Círculo centrado no canto superior direito, com raio de 1,1× a largura do card
    // (diâmetro de 220%). O skew-x-6 desfaz a inclinação do paralelogramo para o
    // círculo não virar elipse. A máscara deixa o centro opaco e vai ficando translúcida
    // até a borda do círculo.
    halftone:
      'absolute top-0 right-0 aspect-square w-[220%] translate-x-1/2 -translate-y-1/2 bg-size-[100%_100%] bg-no-repeat [mask-image:radial-gradient(circle_closest-side,black,transparent)] skew-x-6',
    // Camada com a mesma inclinação do paralelogramo, acima da imagem: assim o número e
    // os badges ficam a mesma distância das bordas inclinadas. O conteúdo desfaz o skew.
    overlay: 'pointer-events-none absolute inset-0 -skew-x-6',
    number: 'absolute top-2.5 right-3 text-sm font-bold text-black/55 skew-x-6',
    badges:
      'pointer-events-auto absolute right-3 bottom-2.5 flex items-center gap-1 skew-x-6',
    imageWrapper: 'absolute inset-0 flex items-end justify-start pb-8 -translate-x-[5%]',
    image: 'aspect-square object-contain drop-shadow-md transition group-hover:scale-105',
    placeholder: 'aspect-square w-1/2',
    // No paralelogramo a base fica deslocada para a esquerda: altura × tan(6°) / 2
    // ≈ 7% da largura. O nome acompanha para alinhar com a ponta inferior esquerda.
    name: 'truncate text-base font-semibold capitalize -translate-x-[7%]',
  },
  variants: {
    // Destaque (ex.: forma atual no modal de variações): o degradê vai da cor do card até um
    // cinza-azulado neutro, no lugar do branco.
    highlighted: { true: { shape: 'bg-[#D1DEF0] to-[#D1DEF0]' } },
    imageVariant: {
      // Arte oficial (Pokémon): ocupa quase toda a largura.
      artwork: { image: 'w-[90%]' },
      // Sprite pequeno em pixel art (itens): ampliado sem borrar.
      sprite: { imageWrapper: 'pl-[6%]', image: 'w-[75%] [image-rendering:pixelated]' },
    },
  },
  defaultVariants: { imageVariant: 'artwork' },
})

// Mobile: card horizontal, com as informações à esquerda e a imagem à direita. Por padrão
// é um paralelogramo invertido em relação ao desktop (topo para a esquerda).
const mobileCard = tv({
  slots: {
    // A margem lateral compensa o quanto as pontas inclinadas passam da caixa: com 6° de
    // inclinação e 112px de altura, 112 × tan(6°) ÷ 2 ≈ 6px de cada lado.
    root: 'group relative mx-1.5 h-28 sm:hidden',
    // Degradê inclinado: da direita para a esquerda girado 30° (240°), com a cor do card
    // (--card-color) partindo do canto superior direito e chegando ao branco em 55%.
    shape:
      'absolute inset-0 overflow-hidden rounded-2xl bg-white bg-linear-240 from-(--card-color)/50 to-white to-55% shadow-xs skew-x-6',
    // Elipse centrada no canto superior direito: semieixo vertical de 40% da largura do card
    // e horizontal de 65% (MOBILE_HALFTONE_ASPECT = 65 / 40), mais larga que alta.
    // O -skew-x-6 desfaz a inclinação para a elipse não ficar torta. A máscara deixa
    // o centro opaco e vai ficando translúcida até a borda da elipse.
    halftone:
      'absolute top-0 right-0 aspect-[13/8] w-[130%] translate-x-1/2 -translate-y-1/2 bg-size-[100%_100%] bg-no-repeat [mask-image:radial-gradient(ellipse_closest-side,black,transparent)] -skew-x-6',
    imageWrapper: 'absolute inset-y-0 right-6 flex items-center',
    image: 'object-contain drop-shadow-md',
    placeholder: 'size-12',
    // Camada com a mesma inclinação do card: as margens do texto e dos badges seguem as
    // bordas inclinadas. O conteúdo desfaz o skew.
    overlay: 'pointer-events-none absolute inset-0 skew-x-6',
    info: 'absolute top-3 left-4 flex max-w-[60%] flex-col items-start -skew-x-6',
    name: 'max-w-full truncate text-lg leading-tight font-semibold capitalize',
    number: 'text-sm font-bold text-black/55',
    badges: 'pointer-events-auto absolute bottom-3 left-4 flex flex-wrap gap-1 -skew-x-6',
  },
  variants: {
    // Mostra o layout mobile também a partir do sm (ex.: dentro de um modal).
    alwaysVisible: { true: { root: 'sm:block' } },
    // "rectangle" tira a inclinação de todas as camadas (e a margem que compensava as pontas).
    shape: {
      parallelogram: {},
      rectangle: {
        root: 'mx-0',
        shape: 'skew-x-0',
        halftone: 'skew-x-0',
        overlay: 'skew-x-0',
        info: 'skew-x-0',
        badges: 'skew-x-0',
      },
    },
    // Destaque (ex.: forma atual no modal de variações): o degradê vai da cor do card até um
    // cinza-azulado neutro, no lugar do branco.
    highlighted: { true: { shape: 'bg-[#D1DEF0] to-[#D1DEF0]' } },
    imageVariant: {
      artwork: { image: 'size-20' },
      sprite: { image: 'size-20 [image-rendering:pixelated]' },
    },
  },
  defaultVariants: { imageVariant: 'artwork', shape: 'parallelogram' },
})

// Placeholder quando não há imagem: a pokébola (SVG branco) vira máscara de um fundo
// escuro translúcido, para aparecer sobre o card branco.
const placeholderStyle: CSSProperties = {
  maskImage: `url("${pokeballIcon}")`,
  maskSize: 'contain',
  maskRepeat: 'no-repeat',
  maskPosition: 'center',
}

// Gerados uma vez e compartilhados por todos os cards.
const halftoneStyle: CSSProperties = { backgroundImage: createHalftoneDataUrl() }

// No mobile a grade é inclinada em 60°. O raio do ponto cai linearmente do centro até a
// borda: raio = espaçamento × maxDotScale × (1 − distância). Os pontos se tocam quando o
// raio chega a metade do espaçamento, então para ficarem juntos até 30% do raio:
// maxDotScale × (1 − 0,3) = 0,5 → maxDotScale ≈ 0,71.
// O espaçamento é relativo ao semieixo vertical da elipse (40% da largura do card): 0,11 dá bolinhas
// de uns 4,5% da largura do card. A opacidade maior deixa o efeito forte mesmo com elas pequenas.
const MOBILE_MERGE_UNTIL = 0.3
/** Largura ÷ altura da elipse do halftone mobile (igual ao aspect-[13/8] da classe). */
const MOBILE_HALFTONE_ASPECT = 13 / 8
const mobileHalftoneStyle: CSSProperties = {
  backgroundImage: createHalftoneDataUrl({
    angle: 60,
    spacing: 0.11,
    aspect: MOBILE_HALFTONE_ASPECT,
    maxDotScale: 0.5 / (1 - MOBILE_MERGE_UNTIL),
    opacity: 0.17,
  }),
}

type ImageVariant = NonNullable<VariantProps<typeof desktopCard>['imageVariant']>

export type CollectionCardProps = {
  name: string
  id: number
  imageUrl: string | null
  imageVariant?: ImageVariant
  /** Cor do degradê do card. */
  color: string
  /** Badges do canto inferior direito no desktop. */
  desktopBadges?: ReactNode
  /** Badges do canto inferior esquerdo no mobile. */
  mobileBadges?: ReactNode
  /** Rota aberta ao clicar no card. */
  to?: string
  onClick?: () => void
  /** "responsive": um layout por breakpoint. "mobile": sempre o layout horizontal do mobile. */
  layout?: 'responsive' | 'mobile'
  /** Fundo do card todo na cor do card, para destacar o item atual. */
  highlighted?: boolean
  /** Formato do card mobile: paralelogramo (padrão) ou retângulo. */
  mobileShape?: 'parallelogram' | 'rectangle'
  className?: string
}

type CardLayoutProps = Omit<CollectionCardProps, 'color' | 'className' | 'to' | 'onClick' | 'layout'>

function formatNumber(id: number) {
  return `#${String(id).padStart(4, '0')}`
}

function CardImage({
  imageUrl,
  name,
  className,
  placeholderClassName,
}: {
  imageUrl: string | null
  name: string
  className: string
  placeholderClassName: string
}) {
  if (!imageUrl) {
    return (
      <span
        aria-hidden
        className={cn('bg-black/10', placeholderClassName)}
        style={placeholderStyle}
      />
    )
  }

  return <img src={imageUrl} alt={name} loading="lazy" className={className} />
}

function DesktopCard({
  name,
  id,
  imageUrl,
  imageVariant,
  desktopBadges,
  highlighted = false,
}: CardLayoutProps) {
  const styles = desktopCard({ imageVariant, highlighted })

  return (
    <div className={styles.root()}>
      <div className={styles.frame()}>
        <div className={styles.shape()}>
          <div className={styles.halftone()} style={halftoneStyle} />
        </div>

        <div className={styles.imageWrapper()}>
          <CardImage
            imageUrl={imageUrl}
            name={name}
            className={styles.image()}
            placeholderClassName={styles.placeholder()}
          />
        </div>

        <div className={styles.overlay()}>
          <span className={styles.number()}>{formatNumber(id)}</span>
          {desktopBadges && <div className={styles.badges()}>{desktopBadges}</div>}
        </div>
      </div>

      <h2 className={styles.name()} title={name}>
        {name}
      </h2>
    </div>
  )
}

function MobileCard({
  name,
  id,
  imageUrl,
  imageVariant,
  mobileBadges,
  highlighted = false,
  mobileShape = 'parallelogram',
  alwaysVisible = false,
}: CardLayoutProps & { alwaysVisible?: boolean }) {
  const styles = mobileCard({ imageVariant, highlighted, shape: mobileShape, alwaysVisible })

  return (
    <div className={styles.root()}>
      <div className={styles.shape()}>
        <div className={styles.halftone()} style={mobileHalftoneStyle} />
      </div>

      <div className={styles.imageWrapper()}>
        <CardImage
          imageUrl={imageUrl}
          name={name}
          className={styles.image()}
          placeholderClassName={styles.placeholder()}
        />
      </div>

      <div className={styles.overlay()}>
        <div className={styles.info()}>
          <h2 className={styles.name()} title={name}>
            {name}
          </h2>
          <span className={styles.number()}>{formatNumber(id)}</span>
        </div>

        {mobileBadges && <div className={styles.badges()}>{mobileBadges}</div>}
      </div>
    </div>
  )
}

export function CollectionCard({
  color,
  to,
  onClick,
  layout = 'responsive',
  className,
  ...props
}: CollectionCardProps) {
  const style = { '--card-color': color } as CSSProperties

  // No responsivo os dois layouts ficam no DOM e o CSS mostra um por breakpoint. Como as
  // imagens usam loading="lazy", a do layout escondido não é baixada.
  const layouts =
    layout === 'mobile' ? (
      <MobileCard {...props} alwaysVisible />
    ) : (
      <>
        <MobileCard {...props} />
        <DesktopCard {...props} />
      </>
    )

  return (
    <article className={cn('cursor-pointer', className)} style={style}>
      {to ? (
        <Link
          to={to}
          onClick={onClick}
          className="block rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {layouts}
        </Link>
      ) : (
        layouts
      )}
    </article>
  )
}

export function CollectionCardSkeleton({
  layout = 'responsive',
  mobileShape = 'parallelogram',
}: Pick<CollectionCardProps, 'layout' | 'mobileShape'>) {
  const desktop = desktopCard()
  const mobile = mobileCard({ alwaysVisible: layout === 'mobile', shape: mobileShape })

  // O degradê animado (utilitário skeleton do index.css) fica numa camada dentro da forma:
  // assim a inclinação e o recorte do card continuam valendo.
  const shimmer = <div className="skeleton absolute inset-0" />

  return (
    <div aria-hidden>
      <div className={mobile.root()}>
        <div className={mobile.shape({ className: 'bg-none bg-transparent' })}>{shimmer}</div>
      </div>

      {layout === 'responsive' && (

        <div className={desktop.root()}>
          <div className={desktop.frame()}>
            <div className={desktop.shape({ className: 'bg-none bg-transparent' })}>{shimmer}</div>
          </div>
          <div className={desktop.name({ className: 'skeleton h-4 w-24 rounded' })} />
        </div>
      )}
    </div>
  )
}
