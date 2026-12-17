# PokeSearch

## Descrição

O **PokeSearch** é uma plataforma para explorar o universo Pokémon com os dados da [PokéAPI](https://pokeapi.co/).

Na plataforma é possível:

- **Pesquisar e listar Pokémon** e consultar os detalhes de cada um: tipos, fraquezas e resistências, habilidades, status, egg groups, grupos específicos e cadeia de evolução.
- **Montar times personalizados** de até 6 Pokémon.
- **Gerar uma imagem do time** com moldura, pronta para baixar e compartilhar.
- **Consultar itens, berries** e outras informações complementares do universo Pokémon.

O objetivo é oferecer uma experiência rápida, visual e organizada, tanto para quem quer só tirar uma dúvida sobre um Pokémon quanto para quem quer planejar e compartilhar o próprio time.

---

# Especificações técnicas

## Tecnologias

| Tecnologia | Uso no projeto |
| --- | --- |
| **Node.js** | Ambiente de execução e gerenciamento de dependências (com **Yarn**) |
| **Vite** | Bundler e servidor de desenvolvimento (`yarn start`) |
| **React + TypeScript** | Biblioteca de interface, com tipagem estática |
| **React Router DOM** | Roteamento entre as páginas da aplicação |
| **shadcn/ui** | Biblioteca base de componentes de interface |
| **Tailwind CSS** | Estilização por classes utilitárias |
| **tailwind-merge** | Junta classes do Tailwind resolvendo conflitos entre elas |
| **tailwind-variants** | Define variantes de estilo dos componentes (tamanho, cor, estado...) |
| **Axios** | Cliente HTTP para consultar a PokéAPI |

## Organização das pastas

```
src
├── assets       # Arquivos estáticos
│   └── images       # Imagens do projeto (ícones, tipos, logos...)
├── docs         # Documentação e especificações do projeto (arquivos .md)
├── components   # Componentes reutilizáveis
│   ├── components   # Componentes genéricos de interface (cards, badges, listas...)
│   ├── inputs       # Campos de formulário (busca, selects, filtros...)
│   └── modals       # Modais e diálogos
├── pages        # Páginas da aplicação, uma pasta por módulo
└── services     # Comunicação com APIs externas (PokéAPI via Axios)
```

## Padrões de projeto

### Idioma do código

- Todo o código é escrito em **inglês**: nomes de componentes, páginas, pastas, arquivos, funções, métodos, variáveis, tipos, interfaces, hooks e constantes.
  - Exemplos: `PokemonCard`, `TeamPage`, `fetchPokemonList`, `selectedTypes`, `isLoading`.
- Os textos exibidos para o usuário na interface ficam em **inglês**, usando os nomes oficiais dos jogos em inglês (tipos, status, categorias etc.).

### Componentes reutilizáveis

- A interface deve ser construída a partir de **componentes reutilizáveis**, evitando duplicação de código e marcação.
- Componentes genéricos ficam em `components/` e não devem depender de uma página específica.
- Sempre que possível, os componentes partem dos componentes do **shadcn/ui** e são estilizados com **Tailwind**.

### Páginas por módulo

Cada página da aplicação tem uma **pasta própria** dentro de `pages/`, com o módulo específico daquela página.

```
pages
└── dashboard
    └── DashboardPage.tsx
```

- O arquivo principal da página segue o padrão `NomeDaPaginaPage.tsx`.
- Componentes, hooks ou utilitários usados **só** por aquela página podem ficar dentro da própria pasta do módulo. Se passarem a ser usados em outro lugar, devem ser movidos para `components/`.

### Estilização

A estilização é feita só com **Tailwind CSS**, sem arquivos `.css` por componente. Para organizar as classes, o projeto usa duas bibliotecas:

#### tailwind-merge

O `tailwind-merge` junta listas de classes e, quando duas classes conflitam, mantém a última. Isso permite que um componente tenha estilos padrão e aceite um `className` externo que os sobrescreve.

- O projeto usa a função utilitária `cn`, que combina o `clsx` (classes condicionais) com o `twMerge`. É o mesmo padrão do shadcn/ui, em `src/lib/utils.ts`:

  ```ts
  import { clsx, type ClassValue } from 'clsx'
  import { twMerge } from 'tailwind-merge'

  export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
  }
  ```

- Exemplo: `cn('p-4 bg-red-500', 'bg-blue-500')` resulta em `p-4 bg-blue-500`.
- Todo componente que aceita `className` deve passar as classes pelo `cn`. Nunca concatene classes com template string.

#### tailwind-variants

O `tailwind-variants` define as **variantes** de um componente em um único lugar, em vez de espalhar condicionais (`if`, ternários) no JSX. Ele já resolve conflitos de classes internamente com o `tailwind-merge`.

- Cada componente com variações visuais declara seus estilos com `tv()`, informando:
  - `base`: classes aplicadas sempre;
  - `variants`: classes de cada variação (ex.: `size`, `color`);
  - `defaultVariants`: valores usados quando nenhuma variante é informada;
  - `compoundVariants`: classes para combinações específicas de variantes;
  - `slots`: quando o componente tem várias partes estilizáveis (ex.: `root`, `image`, `title`).
- Exemplo:

  ```tsx
  import { tv, type VariantProps } from 'tailwind-variants'

  const typeBadge = tv({
    base: 'rounded-full px-3 py-1 text-xs font-semibold uppercase text-white',
    variants: {
      size: {
        sm: 'px-2 text-[10px]',
        md: 'px-3 text-xs',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  })

  type TypeBadgeProps = VariantProps<typeof typeBadge> & {
    className?: string
    children: React.ReactNode
  }

  export function TypeBadge({ size, className, children }: TypeBadgeProps) {
    return <span className={typeBadge({ size, className })}>{children}</span>
  }
  ```

- Os tipos das props de variante vêm do `VariantProps`, assim o TypeScript sabe quais valores cada variante aceita.

### Filtros na URL

- Todos os filtros, buscas e ordenações ficam na **URL** como parâmetros de query string (no padrão de requisições GET). Nenhum filtro fica guardado só no estado do componente.
- Exemplo:

  ```
  /pokemon?type=fire,water&name=char
  ```

- Listas de valores, como vários tipos escolhidos, são separadas por vírgula: `type=fire,water`.
- Parâmetros sem valor não aparecem na URL.
- A leitura e a escrita dos filtros são feitas com o `useSearchParams` do React Router DOM.
- Assim, ao recarregar a página, voltar no navegador ou compartilhar o link, os mesmos filtros continuam aplicados.
- Os filtros de cada listagem também ficam salvos no **localStorage**, cada listagem com a própria chave (ex.: `pokesearch:filters:pokedex`), para continuarem visíveis nas outras páginas. A URL continua sendo a fonte principal:
  - uma URL com filtros é salva;
  - uma URL sem filtros (ex.: vindo pelo menu) recebe os filtros salvos;
  - para aplicar filtros, use `useNavigateWithFilters`, que salva antes de navegar.
- Para salvar os filtros de uma nova listagem, registre a rota dela em `savedFiltersByPath`, em `src/lib/savedFilters.ts`.

### Serviços

- Toda comunicação com a PokéAPI passa pela pasta `services/`, usando **Axios**.
- As páginas e os componentes não fazem requisições HTTP diretamente: eles consomem as funções expostas pelos serviços.
