import { useEffect, type CSSProperties } from 'react'
import { useParams } from 'react-router-dom'
import { tv } from 'tailwind-variants'
import pokeballIcon from '@/assets/images/pokeball.svg'
import { BackLink as BaseBackLink } from '@/components/components/BackLink'
import { NavigationArrow } from '@/components/components/NavigationArrow'
import { PageContainer } from '@/components/components/PageContainer'
import { Pill } from '@/components/components/Pill'
import { SpinningPokeball } from '@/components/components/SpinningPokeball'
import { Button } from '@/components/ui/button'
import { useNavigationShortcuts } from '@/hooks/useKeyboardShortcuts'
import { useKeyedLoader } from '@/hooks/useKeyedLoader'
import { createHalftoneDataUrl } from '@/lib/halftone'
import { getItemPocket } from '@/lib/itemPockets'
import { formatPokemonNumber } from '@/lib/pokemonStats'
import { formatSlug } from '@/services/api'
import { fetchBerryForItem, type BerryDetails } from '@/services/berries'
import {
  fetchItemDetails,
  fetchItemNeighbors,
  type ItemDetails,
  type ItemNeighbor,
} from '@/services/items'
import {
  AttributesSection,
  BerryFlavorsSection,
  BerrySection,
  EffectSection,
  HeldBySection,
  ItemInfoSection,
  MachineSection,
} from './ItemSections'

const hero = tv({
  slots: {
    root: 'flex flex-col items-center gap-4 text-center',
    number: 'text-lg font-bold text-black/55',
    // Imagem no centro e as setas de anterior/próximo nas laterais.
    stage: 'relative flex w-full max-w-xl items-center justify-center',
    picture: 'relative flex aspect-square w-48 items-center justify-center sm:w-60',
    halftone:
      'pointer-events-none absolute -inset-[15%] rounded-full bg-size-[100%_100%] bg-no-repeat [mask-image:radial-gradient(circle_closest-side,black,transparent)]',
    glow: 'pointer-events-none absolute -inset-[10%] rounded-full bg-radial from-(--type-color)/45 to-transparent to-70%',
    // Os sprites de item são pequenos (30 px): ampliados sem suavizar os pixels.
    image:
      'relative size-28 object-contain drop-shadow-lg [image-rendering:pixelated] animate-pokemon-reveal motion-reduce:animate-none sm:size-36',
    placeholder: 'relative size-20 bg-white/80 mask-contain mask-center mask-no-repeat',
    name: 'text-3xl font-bold sm:text-4xl',
    pills: 'flex flex-wrap justify-center gap-2',
    description: 'max-w-xl text-base leading-relaxed text-muted-foreground',
    sections: 'mx-auto mt-12 flex max-w-2xl flex-col gap-8',
  },
})

const styles = hero()

const halftoneStyle: CSSProperties = {
  backgroundImage: createHalftoneDataUrl({ maxDotScale: 1, opacity: 0.14 }),
}

const pokeballMask: CSSProperties = { maskImage: `url("${pokeballIcon}")` }

type ItemPageData = {
  item: ItemDetails
  /** Só para berries. */
  berry: BerryDetails | null
  previous: ItemNeighbor | null
  next: ItemNeighbor | null
}

async function loadItemPage(nameOrId: string): Promise<ItemPageData> {
  const item = await fetchItemDetails(nameOrId)
  const [neighbors, berry] = await Promise.all([
    // Sem os vizinhos a página funciona, só sem as setas.
    fetchItemNeighbors(item.id).catch(() => ({ previous: null, next: null })),
    // Itens com nome de berry que não estão na rota de berries (ex.: Gold Berry) ficam sem.
    fetchBerryForItem(item.slug).catch(() => null),
  ])
  return { item, berry, ...neighbors }
}

const getItemPath = (neighbor: ItemNeighbor | null) => (neighbor ? `/items/${neighbor.id}` : null)

function BackLink() {
  return <BaseBackLink to="/items" label="Items" />
}

function ItemHero({ item, previous, next }: ItemPageData) {
  const pocket = getItemPocket(item.pocket)
  const previousTo = getItemPath(previous)
  const nextTo = getItemPath(next)
  // A/← e D/→ passam para o item anterior ou o próximo.
  useNavigationShortcuts(previousTo, nextTo)

  return (
    <header className={styles.root()}>
      <span className={styles.number()}>{formatPokemonNumber(item.id)}</span>

      <div className={styles.stage()}>
        <NavigationArrow
          to={previousTo}
          side="left"
          label={previous ? `Previous item: ${previous.name}` : 'Previous item'}
        />

        <div className={styles.picture()}>
          <div className={styles.glow()} aria-hidden />
          <div className={styles.halftone()} style={halftoneStyle} aria-hidden />
          {item.imageUrl ? (
            // A key reinicia a animação de entrada a cada item.
            <img key={item.id} src={item.imageUrl} alt={item.name} className={styles.image()} />
          ) : (
            <div className={styles.placeholder()} style={pokeballMask} aria-hidden />
          )}
        </div>

        <NavigationArrow
          to={nextTo}
          side="right"
          label={next ? `Next item: ${next.name}` : 'Next item'}
        />
      </div>

      <h1 className={styles.name()}>{item.name}</h1>

      <div className={styles.pills()}>
        <Pill color={pocket.color}>{pocket.label}</Pill>
        <Pill color="#737373">{formatSlug(item.category)}</Pill>
      </div>

      {item.description && <p className={styles.description()}>{item.description}</p>}
    </header>
  )
}

function ItemPageSkeleton() {
  return (
    <div role="status" aria-label="Loading item">
      <div className={styles.root()} aria-hidden>
        <div className="skeleton h-5 w-16 rounded-md" />
        <div className={styles.picture()}>
          <SpinningPokeball />
        </div>
        <div className="skeleton h-9 w-48 rounded-lg" />
        <div className={styles.pills()}>
          <div className="skeleton h-7 w-24 rounded-full" />
          <div className="skeleton h-7 w-24 rounded-full" />
        </div>
        <div className="flex w-full max-w-md flex-col items-center gap-2">
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-3/4 rounded" />
        </div>
      </div>

      <div className={styles.sections()} aria-hidden>
        <div className="flex flex-col gap-3">
          <div className="skeleton h-6 w-20 rounded-md" />
          <div className="skeleton h-20 rounded-2xl" />
        </div>
        <div className="flex flex-col gap-3">
          <div className="skeleton h-6 w-32 rounded-md" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="skeleton h-[4.5rem] rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function ItemPage() {
  const { nameOrId = '' } = useParams()
  const { data, isLoading, hasError, retry } = useKeyedLoader(nameOrId.toLowerCase(), loadItemPage)

  // Ao trocar de item a página começa do topo.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [nameOrId])

  if (hasError) {
    return (
      <PageContainer>
        <BackLink />
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="font-semibold">Could not load this item.</p>
          <p className="text-sm text-muted-foreground">
            Check the name or number and try again.
          </p>
          <Button variant="outline" onClick={retry}>
            Try again
          </Button>
        </div>
      </PageContainer>
    )
  }

  if (isLoading || !data) {
    return (
      <PageContainer>
        <BackLink />
        <ItemPageSkeleton />
      </PageContainer>
    )
  }

  const { item, berry } = data
  // Cor principal da página: a do bolso da mochila.
  const style = {
    '--type-color': getItemPocket(item.pocket).color,
  } as CSSProperties
  // O efeito completo só aparece se disser mais que a descrição do topo.
  const showEffect = item.effect && item.effect !== item.description

  return (
    <PageContainer style={style}>
      <BackLink />
      <ItemHero {...data} />

      <div className={styles.sections()}>
        {showEffect && <EffectSection effect={item.effect!} />}
        {item.machineMove && <MachineSection move={item.machineMove} />}
        <ItemInfoSection {...item} />
        {berry && <BerrySection berry={berry} />}
        {berry && <BerryFlavorsSection flavors={berry.flavors} />}
        {item.attributes.length > 0 && <AttributesSection attributes={item.attributes} />}
        {item.heldBy.length > 0 && <HeldBySection holders={item.heldBy} />}
      </div>
    </PageContainer>
  )
}
