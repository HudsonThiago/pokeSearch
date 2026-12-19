# Pendências do projeto

Lista de tudo o que o PokeSearch tem. Marque `[x]` conforme os itens forem concluídos.

---

## 1. Configuração inicial

- [x] Criar projeto com Vite + React + TypeScript
- [x] Script `yarn start`
- [x] Instalar e configurar Tailwind CSS
- [x] Instalar e configurar shadcn/ui
- [x] Instalar tailwind-merge, clsx e tailwind-variants e criar a função `cn` em `src/lib/utils.ts`
- [x] Instalar React Router DOM
- [x] Definir as rotas da aplicação (`HashRouter`, com rotas `#/`): Pokédex, Pokémon, Itens, Item, Golpes e Times
- [x] Instalar Axios
- [x] Criar a instância base da PokéAPI em `services/`
- [x] Criar a estrutura de pastas (`assets/images`, `components`, `pages`, `services`)
- [x] Repositório git no GitHub
- [x] Deploy automático no GitHub Pages (GitHub Actions, base `/pokeSearch/` e rotas com hash `#/`)

---

## 2. Layout e componentes globais

- [x] **Layout base**: estrutura comum a todas as páginas (header + navbar + conteúdo + rodapé mobile)
- [x] **Header**: logo, campo de busca da página atual, filtros e atalhos de teclado
- [x] **Navbar**: navegação entre Pokédex, Itens, Golpes e Times (lateral no desktop; rodapé e modal de telas no mobile)
- [x] Componentes de feedback: loading (skeleton), estado vazio e mensagem de erro com "Try again"
- [x] **Atalhos de teclado** (anterior/próximo, favoritar, shiny, som) e modal com a lista de atalhos
- [x] Cursor pointer e efeito ripple em todos os botões do site
- [x] Textos da interface em inglês, com os nomes oficiais dos jogos

---

## 3. Componentes reutilizáveis

### components/components

- [x] **PokemonCard** e **ItemCard**: imagem, número, nome e tipos/bolso (`CollectionCard`)
- [x] **MoveCard**: disco de TM/HM, nome, tipo, categoria, geração, descrição e status do golpe
- [x] **TypeBadge**: badge colorido para cada tipo
- [x] **Status base**: barras de status na página do Pokémon e hexágono de status no time (`StatHexagon`)
- [x] **EvolutionChain**: cadeia de evolução com as condições de evolução (`pages/pokemon/EvolutionSection.tsx`)
- [x] **TypeEffectiveness**: fraquezas, resistências e imunidades em abas
- [x] Rolagem infinita para as listagens (`InfiniteGrid`)
- [x] **Accordion**, **DetailSection**, **BackLink** e **NavigationArrow** para as páginas de detalhe

### components/inputs

- [x] **SearchInput**: busca por nome ou número
- [x] **ToggleChipGroup**: seleção de um ou mais tipos, gerações, formas, egg groups e EVs
- [x] **Select** e **SearchSelect**: listas com busca, ícones e botão de limpar
- [x] **SegmentedTabs**: abas (com carrossel cíclico no mobile no modal de golpes)
- [x] **MoveSelect** e **NumberInput**: golpes, nível, EVs e IVs dos membros do time

### components/modals

- [x] **FilterModal**: filtros da Pokédex (nome, geração, forma, tipo, habilidade, egg group, EVs) dos itens (nome, bolso, categoria, atributos) e dos golpes (nome, tipo, categoria, poder, máquina, geração, prioridade)
- [x] **ConfirmModal**: confirmação de ações (excluir time)
- [x] **PokemonPickerModal**: escolher o Pokémon da vaga, com busca, filtros de tipo e geração e aba de favoritos
- [x] **TeamMemberModal**: apelido, variação, gênero, shiny, item, habilidade, golpes, nível, natureza, EVs e IVs
- [x] **PokemonMovesModal**: golpes por método, com busca, filtros, ordenação e descrição expansível
- [x] **MoveLearnersModal**: Pokémon que aprendem o golpe, por método, com busca, filtro de tipo e ordenação
- [x] **PokemonVarietiesModal**: formas alternativas do Pokémon
- [x] **KeyboardShortcutsModal** e **ScreensModal**

---

## 4. Páginas

### Dashboard (Pokédex) — `pages/dashboard/DashboardPage.tsx`

- [x] Listagem de Pokémon com cards
- [x] Busca por nome ou número
- [x] Filtros pelo modal de filtro (salvos ao voltar para a página)
- [x] Rolagem infinita

### Página do Pokémon — `pages/pokemon/PokemonPage.tsx`

- [x] Rota por nome ou número: `/pokemon/:nameOrId`
- [x] Imagem oficial, versão shiny e grito do Pokémon
- [x] Número, nome, altura, peso e descrição da Pokédex
- [x] Tipos
- [x] Fraquezas, resistências e imunidades
- [x] Status base e EVs ao derrotar
- [x] Habilidades (incluindo habilidade oculta)
- [x] Egg groups (com link para a Pokédex filtrada)
- [x] Cadeia de evolução
- [x] Formas alternativas (mega, regionais, gigantamax)
- [x] Golpes aprendidos (por nível, TM, ovo, tutor e outros), carregados ao abrir o modal
- [x] Navegação para o Pokémon anterior e o próximo
- [x] Favoritar o Pokémon

### Itens — `pages/items/`

- [x] Lista de itens com busca e filtro por bolso, categoria e atributos
- [x] Página do item: imagem, descrição, efeito, preços, golpe ensinado e Pokémon que o seguram
- [x] Dados das berries na página do item: tamanho, firmeza, tempo de crescimento, colheita, sabores e Natural Gift
- [x] Navegação para o item anterior e o próximo

### Golpes — `pages/moves/MovesPage.tsx`

- [x] Lista de todos os golpes, com todas as informações no card
- [x] Busca por nome e filtro por tipo, categoria, poder, máquina, geração e prioridade
- [x] Modal com todos os Pokémon que aprendem o golpe e o método de aprendizado

### Times — `pages/teams/`

- [x] Lista dos times criados
- [x] Criar, renomear e excluir times (até 3)
- [x] Montar time com até 6 Pokémon
- [x] Editar cada membro do time (perfil e status calculados)
- [x] Salvar os times no navegador (localStorage)

### Imagem do time

- [x] Gerar imagem do time com 6 Pokémon em uma moldura (cores do fundo pelo tipo do time)
- [x] Atributos de cada membro na imagem (habilidade, natureza, item, EVs, golpes) e endereço do site na base
- [x] Download da imagem em PNG

---

## 5. Serviços (PokéAPI)

- [x] `pokemon`: lista, detalhes e golpes
- [x] `pokemon-species`: descrição, egg groups, gênero e variações
- [x] `evolution-chain`
- [x] `type`: efetividade de tipos
- [x] `ability`
- [x] `move`
- [x] `egg-group` (via filtro da Pokédex; a página de egg groups foi removida)
- [x] `item` e `item-category`
- [x] `berry`
- [x] Geração, tipos, habilidades e EVs de todos os Pokémon pelos CSVs da PokéAPI (filtros)
- [x] Máquinas (TM, HM e TR) e Pokémon que aprendem cada golpe pelos CSVs da PokéAPI
- [x] Cache das respostas para evitar requisições repetidas

---

## 6. Qualidade e acabamento

- [x] Layout responsivo (mobile, tablet e desktop)
- [x] Acessibilidade (navegação por teclado, textos alternativos, `aria-label` nos botões)
- [x] Favicon e identidade visual
- [x] README do repositório
