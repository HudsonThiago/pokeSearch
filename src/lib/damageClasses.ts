const damageClassIcons = import.meta.glob<string>('../assets/images/moveType/*.png', {
  eager: true,
  import: 'default',
})

/** Categorias dos golpes. Os ícones (assets/images/moveType) são brancos, para o fundo colorido. */
export const damageClasses: Record<string, { label: string; color: string }> = {
  physical: { label: 'Physical', color: '#eb5628' },
  special: { label: 'Special', color: '#375ab2' },
  status: { label: 'Status', color: '#828282' },
}

export function getDamageClassIcon(damageClass: string): string | undefined {
  return damageClassIcons[`../assets/images/moveType/${damageClass}.png`]
}
