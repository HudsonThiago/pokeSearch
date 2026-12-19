import { Outlet } from 'react-router-dom'
import { useFilterUrlSync } from '@/hooks/useSavedFilters'
import { Header } from './Header'
import { MobileFooter } from './MobileFooter'
import { Navbar } from './Navbar'
import { PageScrollFade } from './PageScrollFade'

export function Layout() {
  useFilterUrlSync()

  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <Navbar />
      <Outlet />
      <PageScrollFade />
      <MobileFooter />
    </div>
  )
}
