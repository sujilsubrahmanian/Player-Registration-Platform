import { useAuth } from '../lib/AuthContext'
import OrganizerDashboard from './OrganizerDashboard'

export default function Dashboard() {
  const { profile, profileError, signOut } = useAuth()

  if (profileError) {
    return (
      <div className="min-h-screen bg-brand-paper px-4 py-8 safe-top safe-bottom">
        <div className="max-w-md mx-auto card p-6">
          <h1 className="text-lg font-display font-bold text-brand-rose mb-2">Profile not found</h1>
          <p className="text-sm text-brand-slate mb-6">{profileError}</p>
          <button onClick={signOut} className="btn-secondary">
            Sign Out
          </button>
        </div>
      </div>
    )
  }

  if (profile?.role === 'organizer') {
    return <OrganizerDashboard />
  }

  // Admin placeholder — full Admin panel (manage organizers) lands in Phase 7
  return (
    <div className="min-h-screen bg-brand-paper px-4 py-8 safe-top safe-bottom">
      <div className="max-w-md mx-auto card p-6">
        <h1 className="text-lg font-display font-bold text-brand-forest">
          Welcome, {profile?.full_name || '...'}
        </h1>
        <p className="text-sm text-brand-slate mb-4">
          Role: <span className="font-medium capitalize">{profile?.role}</span>
        </p>
        <p className="text-sm text-brand-slate mb-6">
          The Admin panel (manage organizers, activate/deactivate accounts) lands in Phase 7.
        </p>
        <button onClick={signOut} className="btn-secondary">
          Sign Out
        </button>
      </div>
    </div>
  )
}
