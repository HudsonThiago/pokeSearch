// Atalhos de teclado mostrados no modal de atalhos. Cada combinação é uma lista de teclas;
// `alternatives` são combinações que fazem a mesma coisa (ex.: A ou ←).
export type ShortcutInfo = {
  alternatives: string[][]
  description: string
}

export type ShortcutGroup = {
  title: string
  shortcuts: ShortcutInfo[]
}

/** Ctrl no Windows/Linux, ⌘ no Mac. */
export const CTRL_LABEL =
  typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.userAgent) ? '⌘' : 'Ctrl'

export const shortcutGroups: ShortcutGroup[] = [
  {
    title: 'Pokémon and items',
    shortcuts: [
      { alternatives: [['A'], ['←']], description: 'Previous' },
      { alternatives: [['D'], ['→']], description: 'Next' },
    ],
  },
  {
    title: 'Pokémon page',
    shortcuts: [
      { alternatives: [[CTRL_LABEL, 'S']], description: 'Favorite or unfavorite' },
      { alternatives: [[CTRL_LABEL, 'B']], description: 'Toggle shiny' },
      { alternatives: [[CTRL_LABEL, 'M']], description: 'Toggle sound' },
    ],
  },
  {
    title: 'General',
    shortcuts: [
      { alternatives: [['?']], description: 'Open this shortcut list' },
      { alternatives: [['Esc']], description: 'Close open windows' },
    ],
  },
]
