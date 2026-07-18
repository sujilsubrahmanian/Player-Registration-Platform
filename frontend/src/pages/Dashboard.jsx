import { useAuth } from '../lib/AuthContext'
import OrganizerDashboard from './OrganizerDashboard'

export default function Dashboard() {
  const { profile, profileError, signOut } = useAuth()

  if (profileError) {
    return (
      <div className="min-h-screen bg-brand-cream px-4 py-8">
        <div className="max-w-md mx-auto bg-white rounded-2xl shadow p-6">
          <h1 className="text-lg font-bold text-red-600 mb-2">Profile not found</h1>
          <p className="text-sm text-gray-600 mb-6">{profileError}</p>
          <button
            onClick={signOut}
            className="w-full bg-gray-200 text-gray-800 font-semibold rounded-lg py-2.5"
          >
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
    <div className="min-h-screen bg-brand-cream px-4 py-8">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow p-6">
        <h1 className="text-lg font-bold text-brand-navy">
          Welcome, {profile?.full_name || '...'}
        </h1>
        <p className="text-sm text-gray-500 mb-4">
          Role: <span className="font-medium capitalize">{profile?.role}</span>
        </p>
        <p className="text-sm text-gray-600 mb-6">
          The Admin panel (manage organizers, activate/deactivate accounts) lands in Phase 7.
        </p>
        <button
          onClick={signOut}
          className="w-full bg-gray-200 text-gray-800 font-semibold rounded-lg py-2.5"
        >
          Sign Out
        </button>
      </div>
    </div>
  )
}
