import { getItemPocket } from '@/lib/itemPockets'
import type { ItemSummary } from '@/services/items'
import { CollectionCard } from './CollectionCard'
import { Pill } from './Pill'

type ItemCardProps = {
  item: ItemSummary
  className?: string
}

export function ItemCard({ item, className }: ItemCardProps) {
  const pocket = getItemPocket(item.pocket)

  return (
    <CollectionCard
      className={className}
      name={item.name}
      id={item.id}
      imageUrl={item.imageUrl}
      imageVariant="sprite"
      color={pocket.color}
      to={`/items/${item.id}`}
      desktopBadges={
        <Pill color={pocket.color} size="sm">
          {pocket.label}
        </Pill>
      }
      mobileBadges={
        <Pill color={pocket.color} size="sm">
          {pocket.label}
        </Pill>
      }
    />
  )
}
