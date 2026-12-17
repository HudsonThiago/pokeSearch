import type { ReactNode } from 'react'
import { detailSection, infoCard } from './detailStyles'

export function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  const styles = detailSection()

  return (
    <section className={styles.section()}>
      <h2 className={styles.title()}>{title}</h2>
      {children}
    </section>
  )
}

type InfoCardProps = {
  icon: ReactNode
  label: string
  value: ReactNode
  className?: string
}

/** Card com ícone, rótulo pequeno e valor em destaque (ex.: peso, preço). */
export function InfoCard({ icon, label, value, className }: InfoCardProps) {
  const styles = infoCard()

  return (
    <div className={styles.card({ className })}>
      <span className={styles.icon()} aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <p className={styles.label()}>{label}</p>
        <p className={styles.value()}>{value}</p>
      </div>
    </div>
  )
}
