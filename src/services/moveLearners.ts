import { createCachedLoader, fetchCsv, fetchCsvText, groupBy } from './csv'

/** Um Pokémon e um jeito de ele aprender o golpe (pode aparecer em mais de um método). */
export type MoveLearner = {
  /** Id da forma. */
  id: number
  /** Número na Pokédex nacional. */
  speciesId: number
  name: string
  types: string[]
  /** Sprite pequeno: a lista pode passar de mil Pokémon. Algumas formas não têm. */
  imageUrl: string
  /** Slug do método na PokéAPI (level-up, machine, egg, tutor...). */
  method: string
  /** Nível em que aprende no jogo mais recente; 0 fora do level-up ou ao evoluir. */
  level: number
}

/**
 * A rota /move da PokéAPI diz quais Pokémon aprendem o golpe, mas não como, e buscar cada
 * Pokémon seria até mil requisições por golpe. Por isso a tabela pokemon_moves é baixada uma
 * vez (uns 2 MB comprimidos) e separada por golpe. São mais de 600 mil linhas: cada uma fica
 * como texto até o golpe dela ser pedido.
 */
async function buildLearnerRows() {
  const [header, ...lines] = (await fetchCsvText('pokemon_moves')).trim().split(/\r?\n/)
  const columns = header.split(',')
  const moveColumn = columns.indexOf('move_id')
  const rowsByMove = new Map<string, string[]>()

  for (const line of lines) {
    const moveId = line.split(',', moveColumn + 1)[moveColumn]
    const rows = rowsByMove.get(moveId)
    if (rows) rows.push(line)
    else rowsByMove.set(moveId, [line])
  }

  return { columns, rowsByMove }
}

async function buildLookups() {
  const [pokemon, pokemonTypes, types, methods, versionGroups] = await Promise.all(
    ['pokemon', 'pokemon_types', 'types', 'pokemon_move_methods', 'version_groups'].map(fetchCsv),
  )
  const typeNames = new Map(types.map(({ id, identifier }) => [id, identifier]))

  return {
    pokemonById: new Map(pokemon.map((row) => [row.id, row])),
    typesByPokemon: groupBy(
      [...pokemonTypes].sort((a, b) => Number(a.slot) - Number(b.slot)),
      'pokemon_id',
      ({ type_id }) => typeNames.get(type_id),
    ),
    methodNames: new Map(methods.map(({ id, identifier }) => [id, identifier])),
    versionOrder: new Map(versionGroups.map(({ id, order }) => [id, Number(order)])),
  }
}

const fetchLearnerRows = createCachedLoader(buildLearnerRows)
const fetchLookups = createCachedLoader(buildLookups)

/** Todos os Pokémon que aprendem o golpe, em qualquer jogo, por método e na ordem da Pokédex. */
export async function fetchMoveLearners(moveId: number): Promise<MoveLearner[]> {
  const [{ columns, rowsByMove }, lookups] = await Promise.all([fetchLearnerRows(), fetchLookups()])
  const [pokemonColumn, methodColumn, levelColumn, versionColumn] = [
    'pokemon_id',
    'pokemon_move_method_id',
    'level',
    'version_group_id',
  ].map((column) => columns.indexOf(column))

  // Um registro por Pokémon e método, com o nível do jogo mais recente.
  const latest = new Map<string, { learner: MoveLearner; order: number }>()

  for (const line of rowsByMove.get(String(moveId)) ?? []) {
    const cells = line.split(',')
    const pokemonId = cells[pokemonColumn]
    const pokemon = lookups.pokemonById.get(pokemonId)
    const method = lookups.methodNames.get(cells[methodColumn])
    if (!pokemon || !method) continue

    const key = `${pokemonId}/${method}`
    const order = lookups.versionOrder.get(cells[versionColumn]) ?? 0
    const current = latest.get(key)
    if (current && current.order >= order) continue

    latest.set(key, {
      order,
      learner: {
        id: Number(pokemonId),
        speciesId: Number(pokemon.species_id),
        name: pokemon.identifier.replaceAll('-', ' '),
        types: lookups.typesByPokemon.get(pokemonId) ?? [],
        imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonId}.png`,
        method,
        level: Number(cells[levelColumn]),
      },
    })
  }

  return [...latest.values()]
    .map(({ learner }) => learner)
    .sort((a, b) => a.speciesId - b.speciesId || a.id - b.id)
}
