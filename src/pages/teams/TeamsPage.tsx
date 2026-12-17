import { useRef, useState, type TouchEvent } from 'react'
import { ChevronLeft, ChevronRight, Info, Plus, TriangleAlert, Users } from 'lucide-react'
import { tv } from 'tailwind-variants'
import { NavigationArrow } from '@/components/components/NavigationArrow'
import { PageContainer } from '@/components/components/PageContainer'
import { TeamCard } from '@/components/components/TeamCard'
import { Button } from '@/components/ui/button'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { useTeams } from '@/hooks/useTeams'
import { canCreateTeam, createTeam, MAX_TEAMS, type Team } from '@/lib/teams'

const teamsPage = tv({
  slots: {
    toolbar: 'mb-4 flex flex-wrap items-center gap-x-3 gap-y-2',
    counter: 'rounded-full bg-white px-3 py-1 text-sm font-bold text-black/60 shadow-xs',
    newButton: 'ml-auto rounded-full border-black/5 bg-white px-4 shadow-xs',
    hint: 'flex w-full items-center gap-1.5 text-sm text-muted-foreground sm:w-auto sm:basis-full sm:justify-end',
    warning:
      'mb-4 flex items-start gap-2.5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 shadow-xs ring-1 ring-amber-200',
    // As setas laterais ficam no espaço reservado pelo padding (a partir do sm).
    carousel: 'relative sm:px-16',
    viewport: 'touch-pan-y overflow-hidden rounded-2xl',
    track: 'flex items-start',
    slide: 'w-full shrink-0 transition-opacity duration-300',
    controls: 'mt-4 flex items-center justify-center gap-2',
    mobileArrow:
      'flex size-9 cursor-pointer items-center justify-center rounded-full bg-white text-black/60 shadow-xs transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40 sm:hidden',
    dots: 'flex items-center gap-1.5 rounded-full bg-white px-3 py-2 shadow-xs',
    dot: 'h-2.5 cursor-pointer rounded-full transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
    empty:
      'flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-black/10 px-6 py-16 text-center',
  },
  variants: {
    active: {
      true: { dot: 'w-6 bg-foreground' },
      false: { dot: 'w-2.5 bg-black/15 hover:bg-black/30', slide: 'opacity-40' },
    },
  },
})

/** Distância mínima (px) do arraste para trocar de time no mobile. */
const SWIPE_THRESHOLD = 50

/** Arraste horizontal na faixa do carrossel: segue o dedo e troca de time ao soltar. */
function useSwipe(onSwipe: (direction: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number; horizontal: boolean | null } | null>(null)
  const [offset, setOffset] = useState(0)

  return {
    offset,
    isDragging: offset !== 0,
    handlers: {
      onTouchStart(event: TouchEvent) {
        const touch = event.touches[0]
        start.current = { x: touch.clientX, y: touch.clientY, horizontal: null }
      },
      onTouchMove(event: TouchEvent) {
        const current = start.current
        if (!current) return
        const touch = event.touches[0]
        const deltaX = touch.clientX - current.x
        const deltaY = touch.clientY - current.y
        // Decide no começo do gesto se é arraste lateral ou rolagem da página.
        if (current.horizontal === null && Math.hypot(deltaX, deltaY) > 8) {
          current.horizontal = Math.abs(deltaX) > Math.abs(deltaY)
        }
        if (current.horizontal) setOffset(deltaX)
      },
      onTouchEnd() {
        if (Math.abs(offset) > SWIPE_THRESHOLD) onSwipe(offset < 0 ? 1 : -1)
        start.current = null
        setOffset(0)
      },
      onTouchCancel() {
        start.current = null
        setOffset(0)
      },
    },
  }
}

function TeamsCarousel({ teams, index, onIndexChange }: {
  teams: Team[]
  index: number
  onIndexChange: (index: number) => void
}) {
  const styles = teamsPage()
  const hasPrevious = index > 0
  const hasNext = index < teams.length - 1
  const goTo = (next: number) => onIndexChange(Math.max(0, Math.min(teams.length - 1, next)))
  const goToPrevious = () => goTo(index - 1)
  const goToNext = () => goTo(index + 1)
  const swipe = useSwipe((direction) => goTo(index + direction))

  // Mesmos atalhos das páginas de detalhe. Não valem com foco em campos ou em modais.
  useKeyboardShortcuts([
    { key: 'a', action: goToPrevious },
    { key: 'ArrowLeft', action: goToPrevious },
    { key: 'd', action: goToNext },
    { key: 'ArrowRight', action: goToNext },
  ])

  // Nas pontas o arraste fica "pesado", para mostrar que não há mais times daquele lado.
  const isPullingPastEdge = (swipe.offset > 0 && !hasPrevious) || (swipe.offset < 0 && !hasNext)
  const dragOffset = isPullingPastEdge ? swipe.offset / 3 : swipe.offset

  return (
    <section aria-roledescription="carrossel" aria-label="Your teams">
      <div className={styles.carousel()}>
        <NavigationArrow
          side="left"
          label="Previous team"
          onClick={hasPrevious ? goToPrevious : null}
          className="hidden sm:flex"
        />

        <div className={styles.viewport()} {...swipe.handlers}>
          <div
            className={styles.track()}
            style={{
              transform: `translateX(calc(${-index * 100}% + ${dragOffset}px))`,
              transition: swipe.isDragging ? 'none' : 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {teams.map((team, position) => {
              const isActive = position === index
              const label = `Team ${position + 1} of ${teams.length}`
              return (
                <div
                  key={team.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={label}
                  // Os times fora da tela não recebem foco nem cliques.
                  inert={!isActive}
                  className={styles.slide({ active: isActive })}
                >
                  <TeamCard team={team} eyebrow={label} />
                </div>
              )
            })}
          </div>
        </div>

        <NavigationArrow
          side="right"
          label="Next team"
          onClick={hasNext ? goToNext : null}
          className="hidden sm:flex"
        />
      </div>

      {teams.length > 1 && (
        <div className={styles.controls()}>
          <button
            type="button"
            className={styles.mobileArrow()}
            onClick={goToPrevious}
            disabled={!hasPrevious}
            aria-label="Previous team"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div className={styles.dots()}>
            {teams.map((team, position) => (
              <button
                key={team.id}
                type="button"
                className={styles.dot({ active: position === index })}
                onClick={() => goTo(position)}
                aria-label={`View ${team.name}`}
                aria-current={position === index}
                title={team.name}
              />
            ))}
          </div>
          <button
            type="button"
            className={styles.mobileArrow()}
            onClick={goToNext}
            disabled={!hasNext}
            aria-label="Next team"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </section>
  )
}

export function TeamsPage() {
  const styles = teamsPage()
  const teams = useTeams()
  const [selectedIndex, setSelectedIndex] = useState(0)
  // Ao excluir o último time (ou se outra aba apagar times), volta para um que exista.
  const index = Math.min(selectedIndex, Math.max(teams.length - 1, 0))
  const canCreate = canCreateTeam(teams)
  const extraTeams = teams.length - MAX_TEAMS

  function handleCreate() {
    const team = createTeam()
    // createTeam devolve null no limite; o botão já fica desabilitado, mas a regra é da lógica.
    if (team) setSelectedIndex(teams.length)
  }

  return (
    <PageContainer
      title="Teams"
      description={`Build up to ${MAX_TEAMS} teams with up to 6 Pokémon each. They are saved in this browser.`}
    >
      {teams.length === 0 ? (
        <div className={styles.empty()}>
          <Users className="size-10 text-black/25" />
          <p className="font-semibold">You do not have any teams yet.</p>
          <p className="text-sm text-muted-foreground">
            Create a team and click the slots to choose the Pokémon.
          </p>
          <Button size="lg" className="mt-2 rounded-full px-4" onClick={handleCreate}>
            <Plus />
            Create team
          </Button>
        </div>
      ) : (
        <>
          {extraTeams > 0 && (
            // Times salvos antes do limite existir: nada é apagado, só não dá para criar outros.
            <div id="teams-limit-hint" className={styles.warning()} role="status">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              <p>
                You have {teams.length} saved teams, but the limit is now {MAX_TEAMS}. None were
                deleted: they are all still here. To create a new team, delete{' '}
                {extraTeams + 1} teams.
              </p>
            </div>
          )}

          <div className={styles.toolbar()}>
            <span className={styles.counter()} aria-label={`${teams.length} of ${MAX_TEAMS} teams`}>
              {teams.length}/{MAX_TEAMS} teams
            </span>
            <Button
              variant="outline"
              size="lg"
              className={styles.newButton()}
              onClick={handleCreate}
              disabled={!canCreate}
              aria-describedby={canCreate ? undefined : 'teams-limit-hint'}
            >
              <Plus />
              New team
            </Button>
            {!canCreate && extraTeams <= 0 && (
              <p id="teams-limit-hint" className={styles.hint()}>
                <Info className="size-4 shrink-0" />
                You reached the limit of {MAX_TEAMS} teams. Delete one to create another.
              </p>
            )}
          </div>

          <TeamsCarousel teams={teams} index={index} onIndexChange={setSelectedIndex} />
        </>
      )}
    </PageContainer>
  )
}
