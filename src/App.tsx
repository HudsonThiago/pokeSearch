import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/components/Layout'
import { DashboardPage } from '@/pages/dashboard/DashboardPage'
import { ItemPage } from '@/pages/item/ItemPage'
import { ItemsPage } from '@/pages/items/ItemsPage'
import { MovesPage } from '@/pages/moves/MovesPage'
import { PokemonPage } from '@/pages/pokemon/PokemonPage'
import { TeamsPage } from '@/pages/teams/TeamsPage'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/pokemon/:nameOrId" element={<PokemonPage />} />
          <Route path="/moves" element={<MovesPage />} />
          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/items" element={<ItemsPage />} />
          <Route path="/items/:nameOrId" element={<ItemPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

export default App
