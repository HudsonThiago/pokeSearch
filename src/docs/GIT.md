# Padrão de commits

## Estrutura

Todo commit segue a estrutura:

```
<tipo>: <breve mensagem sobre o que foi commitado>
```

Exemplo:

```
feature: cria página de detalhes do pokémon
```

## Tipos

| Tipo       | Quando usar                                               |
| ---------- | --------------------------------------------------------- |
| `feature`  | Nova funcionalidade, página ou componente                 |
| `fix`      | Correção de bug                                           |
| `refactor` | Mudança no código que não altera o comportamento          |
| `style`    | Ajustes visuais ou de estilização                         |
| `docs`     | Documentação (arquivos da pasta `docs`, README...)        |
| `chore`    | Configuração, dependências, build e tarefas de manutenção |

## Regras

- A mensagem é escrita em **inglês**, em letras minúsculas e sem ponto final.
- Use o verbo no presente: "cria", "adiciona", "corrige", "remove".
- Seja breve e objetivo: a mensagem deve caber em uma linha (até ~72 caracteres).
- Cada commit trata de **um assunto só**. Mudanças sem relação entre si vão em commits separados.
- Se precisar explicar o porquê da mudança, deixe uma linha em branco depois do título e escreva os detalhes no corpo do commit.

## Exemplos

```
feature: adiciona modal de filtro por tipo
fix: corrige busca de pokémon com nome composto
refactor: extrai card de pokémon para components
style: ajusta espaçamento do header no mobile
docs: atualiza pendências do projeto
chore: instala tailwind e shadcn
```
