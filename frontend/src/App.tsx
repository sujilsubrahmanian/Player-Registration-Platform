import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './lib/AuthContext'
import { isSupabaseConfigured } from './lib/supabaseClient'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import TournamentForm from './pages/TournamentForm'
import ManagePlayers from './pages/ManagePlayers'
import PlayerProfile from './pages/PlayerProfile'
import PlayerRegister from './pages/PlayerRegister'
import SetupRequired from './pages/SetupRequired'

export default function App() {
  if (!isSupabaseConfigured) {
    return <SetupRequired />
  }

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/register/:tournamentId" element={<PlayerRegister />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/tournaments/new"
            element={
              <ProtectedRoute allow={['organizer']}>
                <TournamentForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/tournaments/:id/edit"
            element={
              <ProtectedRoute allow={['organizer']}>
                <TournamentForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/tournaments/:id/players"
            element={
              <ProtectedRoute allow={['organizer']}>
                <ManagePlayers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/tournaments/:id/players/:playerId"
            element={
              <ProtectedRoute allow={['organizer']}>
                <PlayerProfile />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
