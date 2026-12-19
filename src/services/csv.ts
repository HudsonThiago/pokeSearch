import axios from 'axios'

/**
 * A PokéAPI não tem rotas para filtrar por vários atributos ao mesmo tempo (ex.: geração,
 * tipos e EVs dos Pokémon, ou bolso e atributos dos itens), e buscar cada recurso seria
 * mais de mil requisições. Por isso os filtros usam os CSVs do próprio repositório da
 * PokéAPI (os mesmos dados que alimentam a API), baixados uma vez só.
 */
const csvApi = axios.create({
  baseURL: 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv',
  responseType: 'text',
})

export type CsvRow = Record<string, string>

/** Linhas do CSV como objetos, pelas colunas do cabeçalho. Os arquivos não têm aspas. */
function parseCsv(text: string): CsvRow[] {
  const [header, ...lines] = text.trim().split(/\r?\n/)
  const columns = header.split(',')

  return lines.map((line) => {
    const cells = line.split(',')
    return Object.fromEntries(columns.map((column, index) => [column, cells[index] ?? '']))
  })
}

/** Texto do CSV, para tabelas grandes demais para virar objetos. */
export async function fetchCsvText(file: string) {
  const { data } = await csvApi.get<string>(`/${file}.csv`)
  return data
}

export async function fetchCsv(file: string) {
  return parseCsv(await fetchCsvText(file))
}

/** Agrupa os valores de uma tabela de relação pelo id (ex.: tipos de cada Pokémon). */
export function groupBy(
  rows: CsvRow[],
  key: string,
  getValue: (row: CsvRow) => string | undefined,
) {
  const groups = new Map<string, string[]>()

  for (const row of rows) {
    const value = getValue(row)
    if (!value) continue
    const group = groups.get(row[key]) ?? []
    group.push(value)
    groups.set(row[key], group)
  }

  return groups
}

/** Promessa guardada para os dados serem baixados uma vez; se falhar, tenta de novo. */
export function createCachedLoader<T>(load: () => Promise<T>) {
  let cached: Promise<T> | undefined

  return () => {
    cached ??= load()
    cached.catch(() => (cached = undefined))
    return cached
  }
}
