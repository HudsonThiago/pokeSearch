import { Candy, Citrus, Coffee, DropletOff, Flame, Sparkle, type LucideIcon } from 'lucide-react'

// Sabores e firmezas de berry em inglês, com a cor e o ícone de cada sabor.
type FlavorInfo = { label: string; color: string; icon: LucideIcon }

const flavors: Record<string, FlavorInfo> = {
  spicy: { label: 'Spicy', color: '#E53935', icon: Flame },
  dry: { label: 'Dry', color: '#1E88E5', icon: DropletOff },
  sweet: { label: 'Sweet', color: '#EC407A', icon: Candy },
  bitter: { label: 'Bitter', color: '#43A047', icon: Coffee },
  sour: { label: 'Sour', color: '#F9B800', icon: Citrus },
}

const firmnessLabels: Record<string, string> = {
  'very-soft': 'Very soft',
  soft: 'Soft',
  hard: 'Hard',
  'very-hard': 'Very hard',
  'super-hard': 'Super hard',
}

/** Maior intensidade de sabor entre todas as berries (Spelon, Belue...). */
export const MAX_FLAVOR_POTENCY = 40

export function getFlavor(name: string): FlavorInfo {
  return flavors[name] ?? { label: name, color: '#737373', icon: Sparkle }
}

export function getFirmnessLabel(firmness: string) {
  return firmnessLabels[firmness] ?? firmness.replaceAll('-', ' ')
}
