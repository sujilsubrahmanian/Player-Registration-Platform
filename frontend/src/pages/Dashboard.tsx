import { useAuth } from '../lib/AuthContext'

export default function Dashboard() {
  const { profile, signOut } = useAuth()

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow p-6">
        <h1 className="text-lg font-bold text-brand-navy">
          Welcome, {profile?.full_name || '...'}
        </h1>
        <p className="text-sm text-gray-500 mb-4">
          Role: <span className="font-medium capitalize">{profile?.role}</span>
        </p>

        <p className="text-sm text-gray-600 mb-6">
          This is a placeholder. Phase 2 adds:
          {profile?.role === 'admin' ? (
            <> the Admin panel (manage organizers, enable/disable accounts).</>
          ) : (
            <> Tournament setup, player management, and the live auction view.</>
          )}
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
