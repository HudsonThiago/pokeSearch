import type { ComponentProps } from 'react'
import { Search } from 'lucide-react'
import { tv } from 'tailwind-variants'

const searchInput = tv({
  slots: {
    root: 'relative flex items-center',
    icon: 'pointer-events-none absolute left-3.5 size-4 text-muted-foreground',
    input:
      'h-10 w-full rounded-full border border-black/5 bg-white pr-4 pl-10 text-sm shadow-xs outline-none transition placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
  },
})

type SearchInputProps = Omit<ComponentProps<'input'>, 'type'>

export function SearchInput({ className, ...props }: SearchInputProps) {
  const styles = searchInput()

  return (
    <div className={styles.root({ className })}>
      <Search className={styles.icon()} aria-hidden />
      <input type="search" className={styles.input()} {...props} />
    </div>
  )
}
