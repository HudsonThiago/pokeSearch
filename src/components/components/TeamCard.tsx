import { useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Check, ImageDown, LoaderCircle, Mars, Pencil, Plus, Trash2, Venus } from 'lucide-react'
import { tv } from 'tailwind-variants'
import { ConfirmModal } from '@/components/modals/ConfirmModal'
import { PokemonPickerModal } from '@/components/modals/PokemonPickerModal'
import { TeamMemberModal } from '@/components/modals/TeamMemberModal'
import { Button } from '@/components/ui/button'
import { getTypeColor } from '@/lib/pokemonTypes'
import { downloadTeamImage } from '@/lib/teamImage'
import {
  deleteTeam,
  MAX_TEAM_SIZE,
  removePokemonFromTeam,
  renameTeam,
  setTeamMember,
  type Team,
  type TeamMember,
} from '@/lib/teams'
import { cn } from '@/lib/utils'
import { getShinyImageUrl } from '@/services/pokemon'
import { CornerHalftone } from './CornerHalftone'
import { TypeBadge } from './TypeBadge'

const teamCard = tv({
  slots: {
    root: 'flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-xs sm:p-6',
    header: 'flex items-center gap-2',
    eyebrow: 'text-xs font-semibold tracking-wide text-black/45 uppercase',
    emptyHint: 'text-xs text-black/40',
    name: 'min-w-0 truncate text-lg font-semibold',
    nameInput:
      'h-9 min-w-0 flex-1 rounded-full border border-black/10 px-4 text-lg font-semibold outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
    count: 'ml-auto shrink-0 rounded-full bg-black/5 px-2.5 py-0.5 text-sm font-bold text-black/55',
    actions: 'flex shrink-0 items-center gap-2',
    // Botão redondo e branco, no estilo dos botões do header e dos modais.
    iconButton:
      'size-9 shrink-0 cursor-pointer rounded-full border-black/5 bg-white text-black/60 shadow-xs hover:bg-white hover:text-foreground',
    deleteButton: 'text-destructive hover:text-destructive',
    // 2 linhas × 3 colunas. A largura máxima mantém cada vaga com uns 150px (um pouco maior que
    // nas 6 colunas de antes) em vez de esticar até a largura do card; no mobile elas encolhem.
    slots: 'mx-auto grid w-full max-w-[30rem] grid-cols-3 gap-3',
    // Vaga preenchida: degradê de cima para baixo com a cor do primeiro tipo, como no card.
    // No hover o card sobe e ganha uma borda na cor do tipo.
    slot: 'group relative isolate flex aspect-[3/4] w-full cursor-pointer flex-col items-center justify-end gap-1 overflow-hidden rounded-xl bg-white bg-linear-to-b from-(--type-color)/50 to-white to-85% p-2 ring-1 ring-black/5 transition outline-none hover:-translate-y-1 hover:shadow-md hover:ring-2 hover:ring-(--type-color) focus-visible:ring-3 focus-visible:ring-ring/50',
    slotTop: 'absolute inset-x-2 z-1 top-1.5 flex items-center justify-between',
    slotLevel: 'text-xs font-bold text-black/60',
    // Bem menor que a vaga e começando abaixo da linha de sexo/nível (mt-5), para não cobri-la.
    slotImage:
      'relative mt-5 min-h-0 w-[62%] flex-1 object-contain drop-shadow-md transition group-hover:scale-105',
    slotName: 'relative w-full truncate text-center text-sm font-semibold capitalize',
    slotSpecies: 'relative -mt-1 w-full truncate text-center text-[11px] text-black/50 capitalize',
    slotTypes: 'relative flex gap-0.5',
    // Vaga vazia: no hover a borda fica sólida e aparece o "Adicionar".
    emptySlot:
      'group flex aspect-[3/4] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-black/10 text-black/25 transition outline-none hover:border-solid hover:border-black/25 hover:bg-black/3 hover:text-black/60 focus-visible:ring-3 focus-visible:ring-ring/50',
    emptyIcon: 'size-6 transition group-hover:scale-125',
    emptyLabel:
      'text-xs font-semibold opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100',
  },
})

const genderIcons = {
  male: { icon: Mars, label: 'Male', className: 'text-[#3B82F6]' },
  female: { icon: Venus, label: 'Female', className: 'text-[#E12C6A]' },
}

function TeamSlot({ member, onClick }: { member: TeamMember; onClick: () => void }) {
  const styles = teamCard()
  const name = member.name.replaceAll('-', ' ')
  const displayName = member.nickname || name
  const imageUrl = member.shiny ? getShinyImageUrl(member.id) : member.imageUrl
  const gender = member.gender && genderIcons[member.gender]
  const style = { '--type-color': getTypeColor(member.types[0]) } as CSSProperties

  return (
    <li>
      <button
        type="button"
        className={styles.slot()}
        style={style}
        onClick={onClick}
        aria-label={`View and edit ${displayName}`}
      >
        <span className={styles.slotTop()}>
          {gender ? (
            <gender.icon className={cn('size-4', gender.className)} aria-label={gender.label} />
          ) : (
            <span />
          )}
          {member.level !== undefined && <span className={styles.slotLevel()}>Nv. {member.level}</span>}
        </span>

        <CornerHalftone size="lg" />
        {imageUrl && <img src={imageUrl} alt="" loading="lazy" className={styles.slotImage()} />}

        <span className={styles.slotName()} title={displayName}>
          {displayName}
        </span>
        {member.nickname && <span className={styles.slotSpecies()}>{name}</span>}

        <span className={styles.slotTypes()}>
          {member.types.map((type) => (
            <TypeBadge key={type} type={type} appearance="icon" size="sm" />
          ))}
        </span>

      </button>
    </li>
  )
}

function EmptySlot({ onClick }: { onClick: () => void }) {
  const styles = teamCard()

  return (
    <li>
      <button type="button" className={styles.emptySlot()} onClick={onClick} aria-label="Add Pokémon">
        <Plus className={styles.emptyIcon()} />
        <span className={styles.emptyLabel()}>Add</span>
      </button>
    </li>
  )
}

function TeamName({ team }: { team: Team }) {
  const styles = teamCard()
  const [draft, setDraft] = useState<string | null>(null)
  const isEditing = draft !== null

  function save() {
    const name = draft?.trim()
    if (name) renameTeam(team.id, name)
    setDraft(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') save()
    if (event.key === 'Escape') setDraft(null)
  }

  if (isEditing) {
    return (
      <>
        <input
          autoFocus
          className={styles.nameInput()}
          value={draft}
          maxLength={40}
          aria-label="Team name"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={save}
        />
        {/* onMouseDown evita que o blur do campo aconteça antes do clique. */}
        <Button
          variant="outline"
          size="icon"
          className={styles.iconButton()}
          onMouseDown={(event) => event.preventDefault()}
          onClick={save}
          aria-label="Save name"
        >
          <Check />
        </Button>
      </>
    )
  }

  return (
    <>
      <h2 className={styles.name()} title={team.name}>
        {team.name}
      </h2>
      <Button
        variant="outline"
        size="icon"
        className={styles.iconButton()}
        onClick={() => setDraft(team.name)}
        aria-label={`Rename team ${team.name}`}
      >
        <Pencil />
      </Button>
    </>
  )
}

type TeamCardProps = {
  team: Team
  /** Texto pequeno acima do nome (ex.: "Time 1 de 3"). */
  eyebrow?: string
}

export function TeamCard({ team, eyebrow }: TeamCardProps) {
  const styles = teamCard()
  const emptySlots = MAX_TEAM_SIZE - team.pokemons.length
  // Posição do Pokémon aberto no modal de detalhes e a da vaga que está escolhendo um Pokémon.
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [pickingIndex, setPickingIndex] = useState<number | null>(null)
  const editingMember = editingIndex === null ? undefined : team.pokemons[editingIndex]
  const isReplacing = pickingIndex !== null && pickingIndex < team.pokemons.length

  const [isDownloading, setIsDownloading] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  async function handleDownload() {
    setIsDownloading(true)
    try {
      await downloadTeamImage(team)
    } catch {
      window.alert('Could not generate the team image. Try again.')
    } finally {
      setIsDownloading(false)
    }
  }


  function handleReplace() {
    // Um modal de cada vez: fecha os detalhes e abre a lista para trocar o Pokémon.
    setPickingIndex(editingIndex)
    setEditingIndex(null)
  }

  function handleRemove() {
    if (editingIndex === null) return
    removePokemonFromTeam(team.id, editingIndex)
    setEditingIndex(null)
  }

  function handlePickerOpenChange(open: boolean) {
    if (open) return
    // Ao trocar um Pokémon (escolhendo ou cancelando), volta para os detalhes dele.
    if (isReplacing) setEditingIndex(pickingIndex)
    setPickingIndex(null)
  }

  return (
    <article className={styles.root()} aria-label={team.name}>
      <div className="flex flex-col gap-1">
        {eyebrow && <span className={styles.eyebrow()}>{eyebrow}</span>}
        <div className={styles.header()}>
          <TeamName team={team} />
          <span className={styles.count()} title="Pokémon in the team">
            {team.pokemons.length}/{MAX_TEAM_SIZE}
          </span>
          <div className={styles.actions()}>
            <Button
              variant="outline"
              size="icon"
              className={styles.iconButton()}
              onClick={handleDownload}
              disabled={isDownloading || team.pokemons.length === 0}
              aria-label={`Download image of team ${team.name}`}
              title={team.pokemons.length === 0 ? 'Add a Pokémon to download the image' : 'Download image (PNG)'}
            >
              {isDownloading ? <LoaderCircle className="animate-spin" /> : <ImageDown />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className={styles.iconButton({ className: styles.deleteButton() })}
              onClick={() => setIsConfirmingDelete(true)}
              aria-label={`Delete team ${team.name}`}
              title="Delete team"
            >
              <Trash2 />
            </Button>
          </div>
        </div>
        {team.pokemons.length === 0 && (
          <p className={styles.emptyHint()}>Click a slot to choose a Pokémon.</p>
        )}
      </div>

      <ol className={styles.slots()}>
        {team.pokemons.map((member, index) => (
          <TeamSlot
            // O mesmo Pokémon pode aparecer mais de uma vez, então a posição entra na key.
            key={`${member.id}-${index}`}
            member={member}
            onClick={() => setEditingIndex(index)}
          />
        ))}
        {Array.from({ length: emptySlots }, (_, index) => (
          <EmptySlot key={`empty-${index}`} onClick={() => setPickingIndex(team.pokemons.length)} />
        ))}
      </ol>

      <ConfirmModal
        open={isConfirmingDelete}
        onOpenChange={setIsConfirmingDelete}
        title="Delete team?"
        description={`Are you sure you want to delete the team "${team.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={() => deleteTeam(team.id)}
      />

      <PokemonPickerModal
        open={pickingIndex !== null}
        onOpenChange={handlePickerOpenChange}
        title={isReplacing ? 'Replace Pokémon' : 'Add Pokémon'}
        onSelect={(pokemon) => {
          if (pickingIndex !== null) setTeamMember(team.id, pickingIndex, pokemon)
        }}
      />

      {editingMember && editingIndex !== null && (
        <TeamMemberModal
          open
          onOpenChange={(open) => !open && setEditingIndex(null)}
          teamId={team.id}
          index={editingIndex}
          member={editingMember}
          onReplace={handleReplace}
          onRemove={handleRemove}
        />
      )}
    </article>
  )
}
