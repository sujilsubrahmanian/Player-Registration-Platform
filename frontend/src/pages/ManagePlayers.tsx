import { useParams, Link } from 'react-router-dom'

export default function ManagePlayers() {
  const { id } = useParams()

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Link to="/dashboard" className="text-brand-blue text-sm mb-4 inline-block">
          ← Back to dashboard
        </Link>
        <div className="bg-white rounded-2xl shadow p-6 text-center">
          <h1 className="text-lg font-bold text-brand-navy mb-2">Manage Players</h1>
          <p className="text-sm text-gray-500">
            Tournament ID: <code>{id}</code>
          </p>
          <p className="text-sm text-gray-400 mt-4">
            Coming in Phase 4: player list, manual add/delete, mark paid/unpaid, edit numbers.
          </p>
        </div>
      </div>
    </div>
  )
}
