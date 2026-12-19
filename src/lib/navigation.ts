import { Backpack, Disc3, LayoutGrid, Users, type LucideIcon } from 'lucide-react'

export type NavItem = {
  label: string
  to: string
  /** Texto curto mostrado no modal de telas do mobile. */
  description: string
  icon: LucideIcon
}

/** Telas principais do site: navbar lateral (desktop) e modal de telas (mobile). */
export const navItems: NavItem[] = [
  { label: 'Pokédex', to: '/', description: 'Every Pokémon, with filters.', icon: LayoutGrid },
  { label: 'Items', to: '/items', description: 'Items, berries and where to use each one.', icon: Backpack },
  { label: 'Moves', to: '/moves', description: 'Every move and who can learn it.', icon: Disc3 },
  { label: 'Teams', to: '/teams', description: 'Build and download your teams.', icon: Users },
]
