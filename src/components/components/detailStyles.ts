import { tv } from 'tailwind-variants'

// Blocos das páginas de detalhe (Pokémon e item). As cores vêm da variável --type-color
// definida na página.
export const detailSection = tv({
  slots: {
    section: 'flex flex-col gap-3',
    title: 'text-lg font-bold',
  },
})

export const infoCard = tv({
  slots: {
    grid: 'grid grid-cols-2 gap-3',
    card: 'flex items-center gap-3 rounded-2xl bg-white p-4 shadow-xs',
    icon: 'flex size-10 shrink-0 items-center justify-center rounded-full bg-(--type-color)/15 text-(--type-color) [&_svg]:size-5',
    label: 'text-xs font-semibold text-muted-foreground',
    value: 'text-xl font-bold',
  },
})
