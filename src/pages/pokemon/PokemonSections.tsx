import { useState, type CSSProperties } from 'react'
import { ChevronRight, Egg, Ruler, Weight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { tv } from 'tailwind-variants'
import { Accordion, AccordionItem } from '@/components/components/Accordion'
import { DetailSection, InfoCard } from '@/components/components/DetailSection'
import { infoCard } from '@/components/components/detailStyles'
import { TypeBadge } from '@/components/components/TypeBadge'
import { SegmentedTabs, type SegmentedTab } from '@/components/inputs/SegmentedTabs'
import { getEggGroupLabel, isEggGroupName } from '@/lib/eggGroups'
import { emptyFilters, writeFilters } from '@/lib/pokemonFilters'
import { getStatIcon, getStatLabel, MAX_BASE_STAT } from '@/lib/pokemonStats'
import type { PokemonStat } from '@/services/pokemon'
import type { TypeEffectiveness, TypeMatchup } from '@/services/types'
import type { PokemonPageData } from './usePokemonDetails'

const sections = tv({
  slots: {
    empty: 'text-sm text-muted-foreground',
    hiddenTag: 'shrink-0 rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground',
    eggGroupCard:
      'transition outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50',
    // Um grupo por linha no mobile, para nomes como "Desconhecido" caberem com a seta.
    eggGroups: 'grid grid-cols-1 gap-3 sm:grid-cols-2',
    eggGroupText: 'min-w-0 [&_p]:truncate',
    eggGroupArrow: 'ml-auto size-5 shrink-0 text-black/30',
    typeGrid: 'grid grid-cols-2 gap-2 sm:grid-cols-4',
    // Altura mínima de uma linha de badges, para a página não pular ao trocar de aba.
    typePanel: 'min-h-7',
    // Um por linha no mobile, para nomes como "Ataque Esp." não quebrarem.
    evGrid: 'grid grid-cols-1 gap-3 sm:grid-cols-3',
    statsGrid: 'grid grid-cols-2 gap-3 sm:grid-cols-3',
    statCard: 'flex flex-col gap-2 rounded-2xl bg-white p-4 shadow-xs',
    statLabel: 'flex items-center gap-1.5 text-xs font-semibold text-muted-foreground',
    // Na cor do primeiro tipo, como a barra.
    statIcon: 'size-4 shrink-0 text-(--type-color)',
    statValue: 'text-2xl font-bold',
    statTrack: 'h-1.5 overflow-hidden rounded-full bg-black/5',
    statBar: 'block h-full rounded-full bg-(--type-color)',
  },
})

const styles = sections()

const info = infoCard()

export function AbilitiesSection({ abilities }: Pick<PokemonPageData, 'abilities'>) {
  return (
    <DetailSection title="Abilities">
      <Accordion>
        {abilities.map((ability) => (
          <AccordionItem
            key={ability.name}
            title={ability.name}
            aside={ability.isHidden && <span className={styles.hiddenTag()}>Hidden</span>}
          >
            {ability.effect || 'No description available.'}
          </AccordionItem>
        ))}
      </Accordion>
    </DetailSection>
  )
}

const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

/** Cada egg group abre a Pokédex filtrada pelo grupo: os Pokémon que podem cruzar com este. */
export function EggGroupsSection({ eggGroups }: { eggGroups: string[] }) {
  return (
    <DetailSection title="Egg groups">
      <div className={styles.eggGroups()}>
        {eggGroups.map((group) => (
          <Link
            key={group}
            to={`/?${writeFilters({ ...emptyFilters, eggGroups: [group] })}`}
            className={info.card({ className: styles.eggGroupCard() })}
          >
            <span className={info.icon()} aria-hidden>
              <Egg />
            </span>
            <div className={styles.eggGroupText()}>
              <p className={info.label()}>Egg group</p>
              <p className={info.value()}>
                {isEggGroupName(group) ? getEggGroupLabel(group) : group}
              </p>
            </div>
            <ChevronRight className={styles.eggGroupArrow()} aria-hidden />
          </Link>
        ))}
      </div>
    </DetailSection>
  )
}

export function SizeSection({ height, weight }: { height: number; weight: number }) {
  return (
    <DetailSection title="Weight and height">
      <div className={info.grid()}>
        <InfoCard icon={<Weight />} label="Weight" value={`${numberFormat.format(weight)} kg`} />
        <InfoCard icon={<Ruler />} label="Height" value={`${numberFormat.format(height)} m`} />
      </div>
    </DetailSection>
  )
}

/**
 * Grade de tipos de ataque. O multiplicador só aparece quando foge do comum da seção
 * (`showMultiplier`): fraquezas 4× e resistências ¼×.
 */
function TypeMatchupGrid({
  matchups,
  showMultiplier,
}: {
  matchups: TypeMatchup[]
  showMultiplier: (multiplier: number) => boolean
}) {
  return (
    <ul className={styles.typeGrid()}>
      {matchups.map(({ type, multiplier }) => (
        <li key={type}>
          <TypeBadge
            type={type}
            multiplier={showMultiplier(multiplier) ? multiplier : undefined}
            className="w-full"
          />
        </li>
      ))}
    </ul>
  )
}

type EffectivenessTab = 'weaknesses' | 'resistances' | 'immunities'

/** O que cada aba mostra: texto quando vazia e quando mostrar o multiplicador no badge. */
const effectivenessTabs: Record<
  EffectivenessTab,
  { label: string; empty: string; showMultiplier: (multiplier: number) => boolean }
> = {
  weaknesses: {
    label: 'Weaknesses',
    empty: 'No type deals extra damage to this Pokémon.',
    showMultiplier: (multiplier) => multiplier >= 4,
  },
  resistances: {
    label: 'Resistances',
    empty: 'This Pokémon does not resist any type.',
    showMultiplier: (multiplier) => multiplier <= 0.25,
  },
  immunities: {
    label: 'Immunities',
    empty: 'This Pokémon is not immune to any type.',
    showMultiplier: () => false,
  },
}

/**
 * Fraquezas, resistências e imunidades em abas (Fraquezas abre primeiro). O número em cada aba
 * mostra quantos tipos ela tem, sem precisar abrir.
 */
export function TypeEffectivenessSection({ effectiveness }: { effectiveness: TypeEffectiveness }) {
  const [tab, setTab] = useState<EffectivenessTab>('weaknesses')
  const current = effectivenessTabs[tab]
  const matchups = effectiveness[tab]
  const tabs: SegmentedTab<EffectivenessTab>[] = (Object.keys(effectivenessTabs) as EffectivenessTab[]).map(
    (value) => ({ value, label: effectivenessTabs[value].label, count: effectiveness[value].length }),
  )

  return (
    <DetailSection title="Type effectiveness">
      <SegmentedTabs label="Type effectiveness" tabs={tabs} value={tab} onChange={setTab} dense />
      <div role="tabpanel" aria-label={current.label} className={styles.typePanel()}>
        {matchups.length === 0 ? (
          <p className={styles.empty({ className: 'py-1 text-center' })}>{current.empty}</p>
        ) : (
          <TypeMatchupGrid matchups={matchups} showMultiplier={current.showMultiplier} />
        )}
      </div>
    </DetailSection>
  )
}

/** EVs que o Pokémon dá ao ser derrotado: só os status com valor acima de zero. */
export function EvYieldSection({ stats }: { stats: PokemonStat[] }) {
  const yields = stats.filter(({ effort }) => effort > 0)
  if (yields.length === 0) return null

  return (
    <DetailSection title="EV yield">
      <ul className={styles.evGrid()}>
        {yields.map((stat) => {
          const Icon = getStatIcon(stat.name)

          return (
            <li key={stat.name}>
              <InfoCard
                icon={Icon && <Icon />}
                label={getStatLabel(stat.name)}
                value={`+${stat.effort} ${stat.effort === 1 ? 'EV' : 'EVs'}`}
              />
            </li>
          )
        })}
      </ul>
    </DetailSection>
  )
}

export function StatsSection({ stats }: { stats: PokemonStat[] }) {
  return (
    <DetailSection title="Base stats">
      <ul className={styles.statsGrid()}>
        {stats.map((stat) => {
          const percentage = Math.min(100, (stat.value / MAX_BASE_STAT) * 100)
          const style: CSSProperties = { width: `${percentage}%` }
          const Icon = getStatIcon(stat.name)

          return (
            <li key={stat.name} className={styles.statCard()}>
              <span className={styles.statLabel()}>
                {Icon && <Icon className={styles.statIcon()} aria-hidden />}
                {getStatLabel(stat.name)}
              </span>
              <span className={styles.statValue()}>{stat.value}</span>
              <span className={styles.statTrack()} aria-hidden>
                <span className={styles.statBar()} style={style} />
              </span>
            </li>
          )
        })}
      </ul>
    </DetailSection>
  )
}

