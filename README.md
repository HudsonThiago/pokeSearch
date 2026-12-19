<p align="center">
  <img src="public/favicon.svg" alt="Logo do PokeSearch" width="72" />
</p>

<h1 align="center">PokeSearch</h1>

<p align="center">
  Uma Pokédex completa para explorar Pokémon, itens e montar times, feita com React e os dados da <a href="https://pokeapi.co">PokéAPI</a>.
</p>

<p align="center">
  <a href="https://hudsonthiago.github.io/pokeSearch/"><strong>Acessar o site</strong></a>
</p>

---

![Pokédex do PokeSearch](src/docs/images/pokedex.png)

![Página do Charizard no PokeSearch](src/docs/images/pokemon.png)

## Sobre o projeto

O PokeSearch reúne em um só lugar as informações de todos os Pokémon e itens dos jogos, com busca, filtros e páginas de detalhe, além de um montador de times que gera uma imagem pronta para compartilhar.

Ele não tem back-end: tudo é buscado direto da PokéAPI no navegador, e os times e favoritos ficam salvos no próprio navegador (`localStorage`). A interface é em inglês, com os nomes oficiais dos jogos.

## Funcionalidades

### Pokédex

- Lista de todos os Pokémon com rolagem infinita.
- Busca por nome ou número.
- Filtros por geração, forma (mega, gigantamax, formas regionais, lendários, míticos, babies), tipo (união ou interseção), habilidade, egg group e EVs.

### Página do Pokémon

- Imagem oficial, versão shiny e grito do Pokémon.
- Tipos, descrição da Pokédex, altura e peso.
- Fraquezas, resistências e imunidades.
- Habilidades, incluindo a oculta.
- Status base e EVs ao derrotar.
- Egg groups e cadeia de evolução com as condições de cada evolução.
- Formas alternativas (megas, formas regionais, gigantamax).
- Modal com todos os golpes que o Pokémon aprende, por nível, TM, ovo, tutor e outros métodos, com busca, filtros por tipo e categoria e ordenação.
- Navegação para o Pokémon anterior e o próximo, e botão de favoritar.

### Itens

- Lista de itens com busca e filtros por bolso da mochila, categoria e atributos.
- Página do item com descrição, efeito, preços, golpe ensinado e Pokémon selvagens que o seguram.
- Dados das berries: tamanho, firmeza, tempo de crescimento, colheita, sabores e Natural Gift.

### Golpes

- Lista de todos os golpes com disco de TM/HM, tipo, categoria, geração, descrição, poder, precisão, PP e prioridade.
- Busca por nome e filtros por tipo, categoria, poder, máquina, geração e prioridade.
- Modal com todos os Pokémon que aprendem o golpe, por nível, TM, ovo, tutor e outros métodos.

### Times

- Até 3 times com até 6 Pokémon cada.
- Escolha de Pokémon com busca, filtros por tipo e geração e uma aba de favoritos.
- Edição de cada membro: apelido, forma, gênero, shiny, item, habilidade, golpes, nível, natureza, EVs e IVs, com os status calculados.
- Download de uma imagem PNG do time, com a cor de fundo baseada nos tipos.

### Atalhos de teclado

| Tecla                   | Ação                                |
| ----------------------- | ----------------------------------- |
| `A` ou `←` / `D` ou `→` | Pokémon ou item anterior / próximo  |
| `Ctrl` + `S`            | Favoritar ou desfavoritar o Pokémon |
| `Ctrl` + `B`            | Ver a versão shiny                  |
| `Ctrl` + `M`            | Ligar ou desligar o som             |
| `?`                     | Abrir a lista de atalhos            |
| `Esc`                   | Fechar janelas abertas              |

No Mac, use `⌘` no lugar de `Ctrl`.

## Dados: PokéAPI

Todos os dados vêm da [PokéAPI](https://pokeapi.co), uma API REST gratuita e aberta com as informações dos jogos de Pokémon:

- **API REST** (`https://pokeapi.co/api/v2`): Pokémon, espécies, evoluções, tipos, habilidades, golpes, itens e berries.
- **CSVs do repositório da PokéAPI**: usados para filtrar os Pokémon (geração, tipos, habilidades, egg groups e EVs), os itens e os golpes de uma vez, e para saber quais Pokémon aprendem cada golpe, sem fazer uma requisição por recurso.
- **[PokeAPI/sprites](https://github.com/PokeAPI/sprites)**: imagens oficiais, versões shiny e sprites de itens.

As respostas ficam em cache durante a navegação, para não repetir requisições.

## Tecnologias

- [React 19](https://react.dev) e [TypeScript](https://www.typescriptlang.org)
- [Vite 8](https://vite.dev) como ferramenta de build e servidor de desenvolvimento
- [Tailwind CSS 4](https://tailwindcss.com) com [tailwind-variants](https://www.tailwind-variants.org) e [tailwind-merge](https://github.com/dcastil/tailwind-merge)
- [shadcn/ui](https://ui.shadcn.com) e [Radix UI](https://www.radix-ui.com) para componentes acessíveis (modais, selects)
- [React Router 7](https://reactrouter.com) com `HashRouter`, para funcionar em hospedagem estática como o GitHub Pages
- [Axios](https://axios-http.com) para as requisições à PokéAPI
- [Lucide](https://lucide.dev) para os ícones e a fonte [Geist](https://vercel.com/font)
- [Oxlint](https://oxc.rs) para o lint

## Como rodar

### Pré-requisitos

- [Node.js](https://nodejs.org) 20.19 ou mais recente (ou 22.12+), exigido pelo Vite 8
- [Yarn](https://classic.yarnpkg.com) 1

### Passo a passo

```bash
# 1. Instalar as dependências
yarn install

# 2. Rodar em modo de desenvolvimento
yarn start
```

O site abre em [http://localhost:5173](http://localhost:5173).

### Scripts

| Comando                   | O que faz                                                 |
| ------------------------- | --------------------------------------------------------- |
| `yarn start` / `yarn dev` | Servidor de desenvolvimento com recarregamento automático |
| `yarn build`              | Verifica os tipos e gera a versão de produção em `dist/`  |
| `yarn preview`            | Serve a versão de produção em `localhost:4173/pokeSearch/` |
| `yarn lint`               | Roda o Oxlint                                             |

> **`yarn start` não sobe?** Se o Vite avisar que já existe um servidor rodando e nenhum estiver aberto, apague a pasta `node_modules/.vite/lock` e tente de novo.

## Deploy

O site é publicado no [GitHub Pages](https://hudsonthiago.github.io/pokeSearch/) automaticamente a cada push na branch `master`:

1. O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) instala as dependências, roda o lint e gera o build.
2. A pasta `dist` é enviada para a branch `gh-pages`, que o GitHub Pages serve.

O build usa o caminho base `/pokeSearch/` (em [`vite.config.ts`](vite.config.ts)) e as rotas usam `#/`, então qualquer página pode ser aberta direto pelo link. Para publicar de novo sem um commit novo, rode o workflow pela aba **Actions** do repositório.

## Estrutura de pastas

```text
src/
├── assets/images/        Ícones dos tipos, categorias de golpe e pokébola
├── components/
│   ├── components/       Componentes de interface (cards, header, navbar, seções...)
│   ├── inputs/           Campos (busca, selects, abas, chips...)
│   ├── modals/           Modais (filtros, golpes, escolha e edição de Pokémon...)
│   └── ui/               Componentes base do shadcn/ui
├── docs/                 Documentação do projeto
├── hooks/                Hooks (listas paginadas, filtros, favoritos, times...)
├── lib/                  Regras e dados fixos (tipos, status, evoluções, imagem do time...)
├── pages/                Páginas: dashboard (Pokédex), pokemon, items, item, moves e teams
└── services/             Acesso à PokéAPI e aos CSVs, com cache
```

### Rotas

| Rota                      | Página            |
| ------------------------- | ----------------- |
| `#/`                      | Pokédex           |
| `#/pokemon/:nomeOuNumero` | Página do Pokémon |
| `#/items`                 | Lista de itens    |
| `#/items/:nomeOuNumero`   | Página do item    |
| `#/moves`                 | Lista de golpes   |
| `#/teams`                 | Times             |

## Documentação

- [Padrões do projeto](src/docs/PROJECT.md): idioma, componentes, estilos e organização do código.
- [Pendências](src/docs/PENDENCIAS.md): tudo o que o site tem.
- [Commits](src/docs/GIT.md): padrão das mensagens de commit.

## Aviso

Projeto feito por fã, sem fins comerciais e sem ligação com a Nintendo, a Game Freak, a Creatures ou a The Pokémon Company. Pokémon e os nomes dos personagens são marcas registradas dos seus donos.
