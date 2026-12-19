import type { CSSProperties } from 'react'
import {
  Check,
  Clock,
  Coins,
  Disc3,
  Droplets,
  Hand,
  Ruler,
  ShoppingCart,
  Sprout,
  Target,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { tv } from 'tailwind-variants'
import { DetailSection, InfoCard } from '@/components/components/DetailSection'
import { SegmentedPolarChart } from '@/components/components/SegmentedPolarChart'
import { infoCard } from '@/components/components/detailStyles'
import { TypeBadge } from '@/components/components/TypeBadge'
import { getFirmnessLabel, getFlavor, MAX_FLAVOR_POTENCY } from '@/lib/berries'
import { getItemAttributeLabel } from '@/lib/itemAttributes'
import type { BerryDetails, BerryFlavor } from '@/services/berries'
import type { ItemDetails } from '@/services/items'

const sections = tv({
  slots: {
    text: 'rounded-2xl bg-white p-4 text-sm leading-relaxed shadow-xs',
    note: 'text-xs text-muted-foreground',
    // Um por linha no mobile, para valores como preços longos não quebrarem.
    infoGrid: 'grid grid-cols-1 gap-3 sm:grid-cols-3',
    attributes: 'flex flex-wrap gap-2',
    attribute:
      'inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-medium shadow-xs [&_svg]:size-4 [&_svg]:text-(--type-color)',
    holders: 'grid grid-cols-2 gap-3 sm:grid-cols-4',
    holder:
      'flex flex-col items-center gap-1 rounded-2xl bg-white p-3 text-center shadow-xs transition outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50',
    holderImage: 'size-20 object-contain drop-shadow-sm',
    holderName: 'w-full truncate text-sm font-semibold capitalize',
    holderRarity: 'text-xs text-muted-foreground',
    naturalGift: 'flex items-center gap-2',
    // Berry no mobile: duas colunas de cards compactos, com o ícone em cima do texto.
    berryGrid: 'grid grid-cols-2 gap-3 sm:grid-cols-3',
    berryCard:
      'flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4 [&_p:last-child]:text-lg sm:[&_p:last-child]:text-xl',
    // Sabores: um card com duas colunas (uma embaixo da outra no mobile): o gráfico polar e a
    // lista com uma linha por sabor. A cor de cada sabor vem de --flavor-color.
    flavorCard: 'grid items-center gap-5 rounded-2xl bg-white p-5 shadow-xs sm:grid-cols-2 sm:gap-6',
    // Margem vertical para os ícones, que ficam fora do gráfico, não encostarem na borda.
    flavorChart: 'mx-auto my-3 max-w-64',
    flavors: 'flex flex-col gap-1.5',
    flavor:
      'flex items-center gap-3 rounded-full bg-linear-to-r from-(--flavor-color)/12 to-transparent to-70% py-1.5 pr-4 pl-1.5',
    // Sabor ausente: apagado e cinza. Com cores, sem opacity nem filtro no grupo, que pesam
    // mais para a GPU.
    flavorEmpty: 'bg-none text-black/40',
    flavorIcon:
      'flex size-8 shrink-0 items-center justify-center rounded-full bg-(--flavor-color) text-white shadow-sm [&_svg]:size-4',
    // Nome em cima e a barra embaixo, ocupando toda a largura entre o ícone e o valor.
    flavorBody: 'flex min-w-0 flex-1 flex-col gap-1.5',
    flavorName: 'flex items-center gap-1.5 text-sm leading-none font-semibold',
    // Sabor mais forte da berry.
    flavorBadge:
      'rounded-full bg-(--flavor-color) px-1.5 py-0.5 text-[10px] leading-none font-bold text-white uppercase',
    flavorTrack: 'h-2.5 w-full overflow-hidden rounded-full bg-black/5',
    flavorBar: 'block h-full rounded-full bg-(--flavor-color)',
    flavorValue: 'w-7 shrink-0 text-right text-base font-bold tabular-nums',
  },
})

const styles = sections()
const info = infoCard()
const priceFormat = new Intl.NumberFormat('en-US')

export function EffectSection({ effect }: { effect: string }) {
  return (
    <DetailSection title="Effect">
      <p className={styles.text()}>{effect}</p>
    </DetailSection>
  )
}

/** Preço na loja e poder de arremesso, quando o item tiver. */
export function ItemInfoSection({ price, flingPower }: ItemDetails) {
  if (!price && flingPower === null) return null

  return (
    <DetailSection title="Details">
      <div className={styles.infoGrid()}>
        {price && (
          <>
            <InfoCard
              icon={<ShoppingCart />}
              label="Buy price"
              value={price.purchase > 0 ? `₽ ${priceFormat.format(price.purchase)}` : 'Not sold'}
            />
            <InfoCard
              icon={<Coins />}
              label="Sell price"
              value={price.sell > 0 ? `₽ ${priceFormat.format(price.sell)}` : 'Cannot be sold'}
            />
          </>
        )}
        {flingPower !== null && (
          <InfoCard
            icon={<Target />}
            label="Fling power"
            value={flingPower}
          />
        )}
      </div>
      {price && <p className={styles.note()}>Prices in {price.versionGroup}.</p>}
    </DetailSection>
  )
}

export function MachineSection({ move }: { move: NonNullable<ItemDetails['machineMove']> }) {
  return (
    <DetailSection title="Move taught">
      <div className={info.grid()}>
        <InfoCard icon={<Disc3 />} label={`In ${move.versionGroup}`} value={move.name} />
      </div>
    </DetailSection>
  )
}

export function AttributesSection({ attributes }: { attributes: string[] }) {
  return (
    <DetailSection title="Attributes">
      <ul className={styles.attributes()}>
        {attributes.map((attribute) => (
          <li key={attribute} className={styles.attribute()}>
            <Check aria-hidden />
            {getItemAttributeLabel(attribute)}
          </li>
        ))}
      </ul>
    </DetailSection>
  )
}

/** Pokémon selvagens que podem aparecer segurando o item. */
export function HeldBySection({ holders }: { holders: ItemDetails['heldBy'] }) {
  return (
    <DetailSection title="Held by wild Pokémon">
      <ul className={styles.holders()}>
        {holders.map((holder) => (
          <li key={holder.id}>
            <Link to={`/pokemon/${holder.id}`} className={styles.holder()}>
              <img src={holder.imageUrl} alt="" loading="lazy" className={styles.holderImage()} />
              <span className={styles.holderName()}>{holder.name}</span>
              <span className={styles.holderRarity()}>{holder.rarity}% chance</span>
            </Link>
          </li>
        ))}
      </ul>
    </DetailSection>
  )
}

const sizeFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

/** Dados da árvore e da berry. Só aparecem os que a PokéAPI tem. */
export function BerrySection({ berry }: { berry: BerryDetails }) {
  const { size, firmness, growthTime, maxHarvest, soilDryness } = berry
  const { naturalGiftPower, naturalGiftType } = berry

  const cards = [
    size && (
      <InfoCard
        className={styles.berryCard()}
        key="size"
        icon={<Ruler />}
        label="Size"
        value={`${sizeFormat.format(size / 10)} cm`}
      />
    ),
    firmness && (
      <InfoCard
        className={styles.berryCard()}
        key="firmness"
        icon={<Hand />}
        label="Firmness"
        value={getFirmnessLabel(firmness)}
      />
    ),
    // A árvore passa por 4 estágios até dar frutos.
    growthTime && (
      <InfoCard
        className={styles.berryCard()}
        key="growth"
        icon={<Clock />}
        label="Growth time"
        value={`${growthTime * 4} h`}
      />
    ),
    maxHarvest && (
      <InfoCard
        className={styles.berryCard()}
        key="harvest"
        icon={<Sprout />}
        label="Max harvest"
        value={`${maxHarvest} ${maxHarvest === 1 ? 'berry' : 'berries'}`}
      />
    ),
    soilDryness && (
      <InfoCard
        className={styles.berryCard()}
        key="soil"
        icon={<Droplets />}
        label="Soil dryness"
        value={`${soilDryness} per hour`}
      />
    ),
    naturalGiftPower && (
      <InfoCard
        className={styles.berryCard()}
        key="natural-gift"
        icon={<Target />}
        label="Natural Gift"
        value={
          <span className={styles.naturalGift()}>
            {naturalGiftPower}
            {naturalGiftType && <TypeBadge type={naturalGiftType} size="sm" />}
          </span>
        }
      />
    ),
  ].filter(Boolean)

  if (cards.length === 0) return null

  return (
    <DetailSection title="Berry">
      <div className={styles.berryGrid()}>{cards}</div>
    </DetailSection>
  )
}

/**
 * Ordem dos sabores no gráfico, no sentido horário a partir do topo: a mesma dos jogos
 * (cada sabor fica entre os dois com que combina nos Pokéblocks/Poffins).
 */
const FLAVOR_ORDER = ['spicy', 'dry', 'sweet', 'bitter', 'sour']

/** Faixas de cada fatia do gráfico: com a escala de 0 a 40, cada faixa vale 10. */
const FLAVOR_LEVELS = 4

/** Cor do ícone de um sabor que a berry não tem. */
const EMPTY_FLAVOR_COLOR = '#c4c4c4'

/** Miolo do gráfico, em coordenadas do viewBox (200×200, centro em 100,100). */
const CENTER_DOT_RADIUS = 15
const CENTER_ICON_SIZE = 16

/** Gráfico polar com uma fatia por sabor, em faixas na cor do sabor, e a lista com os valores. */
export function BerryFlavorsSection({ flavors }: { flavors: BerryFlavor[] }) {
  // Berries sem dados de sabor (ex.: Hopo) não mostram a seção.
  const strongest = Math.max(0, ...flavors.map(({ potency }) => potency))
  if (strongest <= 0) return null

  const potencyOf = (name: string) => flavors.find((flavor) => flavor.name === name)?.potency ?? 0
  const ordered = FLAVOR_ORDER.map((name) => ({ name, potency: potencyOf(name), ...getFlavor(name) }))
  const main = ordered.filter(({ potency }) => potency === strongest)
  // O miolo mostra o sabor principal, se só um for o mais forte.
  const single = main.length === 1 ? main[0] : null

  const segments = ordered.map(({ name, label, color, icon, potency }) => ({
    key: name,
    label,
    value: potency,
    color,
    icon,
  }))

  return (
    <DetailSection title="Flavors">
      <div className={styles.flavorCard()}>
        <SegmentedPolarChart
          segments={segments}
          max={MAX_FLAVOR_POTENCY}
          levels={FLAVOR_LEVELS}
          label="Flavors"
          className={styles.flavorChart()}
          center={
            single && (
              <g aria-hidden>
                <circle cx={100} cy={100} r={CENTER_DOT_RADIUS} fill={single.color} />
                <single.icon
                  x={100 - CENTER_ICON_SIZE / 2}
                  y={100 - CENTER_ICON_SIZE / 2}
                  width={CENTER_ICON_SIZE}
                  height={CENTER_ICON_SIZE}
                  color="white"
                />
              </g>
            )
          }
        />

        <ul className={styles.flavors()}>
          {ordered.map(({ name, label, color, icon: Icon, potency }) => {
            const isMain = main.length === 1 && potency === strongest
            const barStyle: CSSProperties = {
              width: `${Math.min(100, (potency / MAX_FLAVOR_POTENCY) * 100)}%`,
            }

            return (
              <li
                key={name}
                className={styles.flavor({ className: potency === 0 && styles.flavorEmpty() })}
                style={{ '--flavor-color': potency === 0 ? EMPTY_FLAVOR_COLOR : color } as CSSProperties}
                aria-label={`${label}: ${potency}${isMain ? ' (main flavor)' : ''}`}
              >
                <span className={styles.flavorIcon()} aria-hidden>
                  <Icon />
                </span>
                <span className={styles.flavorBody()} aria-hidden>
                  <span className={styles.flavorName()}>
                    {label}
                    {isMain && <span className={styles.flavorBadge()}>Main</span>}
                  </span>
                  <span className={styles.flavorTrack()}>
                    <span className={styles.flavorBar()} style={barStyle} />
                  </span>
                </span>
                <span className={styles.flavorValue()} aria-hidden>
                  {potency}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </DetailSection>
  )
}
