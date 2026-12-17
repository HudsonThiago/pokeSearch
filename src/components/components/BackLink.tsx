import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

type BackLinkProps = {
  /** Tela para onde a seta volta (ex.: a lista). */
  to: string
  label: string
}

/**
 * Seta de voltar no topo das páginas de detalhe (Pokémon, item). Fica na mesma coluna
 * centralizada das seções da página (max-w-2xl), para alinhar com elas no desktop; no
 * mobile a coluna já ocupa a largura toda. A margem de baixo separa a seta do topo da
 * página (ex.: o número do Pokémon), que vem logo depois.
 */
export function BackLink({ to, label }: BackLinkProps) {
  return (
    // flex: sem a altura de linha extra de um bloco com texto, a margem fica exata.
    <div className="mx-auto mb-5 flex max-w-2xl sm:mb-6">
      <Link
        to={to}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground [&_svg]:size-4"
      >
        <ArrowLeft aria-hidden />
        {label}
      </Link>
    </div>
  )
}
