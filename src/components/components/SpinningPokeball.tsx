import type { CSSProperties } from 'react'
import pokeballIcon from '@/assets/images/pokeball.svg'
import { cn } from '@/lib/utils'

// A pokébola (SVG branco e cinza) vira máscara de um fundo branco: fica toda branca.
const pokeballMask: CSSProperties = { maskImage: `url("${pokeballIcon}")` }

/** Pokébola branca girando, usada no lugar da imagem enquanto a página carrega. */
export function SpinningPokeball({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'size-20 animate-pokeball-spin bg-white mask-contain mask-center mask-no-repeat drop-shadow-sm motion-reduce:animate-none',
        className,
      )}
      style={pokeballMask}
      aria-hidden
    />
  )
}
