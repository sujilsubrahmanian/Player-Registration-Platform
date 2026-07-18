import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../lib/AuthContext'
import BrandMark from '../components/BrandMark'

export default function OrganizerDashboard() {
  const { profile, signOut } = useAuth()
  const [tournaments, setTournaments] = useState([])
  const [loading, setLoading] = useState(true)
  const [copiedId, setCopiedId] = useState(null)

  useEffect(() => {
    if (!profile) return
    loadTournaments()
  }, [profile])

  async function loadTournaments() {
    setLoading(true)
    const { data, error } = await supabase
      .from('tournaments')
      .select('*')
      .eq('organizer_id', profile.id)
      .order('created_at', { ascending: false })
    if (!error && data) setTournaments(data)
    setLoading(false)
  }

  function copyLink(tournamentId) {
    const url = `${window.location.origin}/register/${tournamentId}`
    navigator.clipboard.writeText(url)
    setCopiedId(tournamentId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Header: plain solid bar, normal document flow (no overlap tricks) */}
      <header className="bg-brand-gradient px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark size={40} />
            <div className="min-w-0">
              <p className="text-white font-bold leading-tight truncate">{profile?.full_name}</p>
              <p className="text-white/50 text-xs">Organizer</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="text-white/70 text-sm font-medium px-3 py-1.5 rounded-lg border border-white/20 flex-shrink-0"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Content: normal padding below the header, nothing pulled up under it */}
      <main className="max-w-2xl mx-auto px-4 py-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-brand-navy">Your Tournaments</h2>
          <Link
            to="/dashboard/tournaments/new"
            className="bg-brand-gold text-brand-navy text-sm font-semibold rounded-lg px-4 py-2"
          >
            + New Tournament
          </Link>
        </div>

        {loading && <p className="text-gray-500 text-sm">Loading…</p>}

        {!loading && tournaments.length === 0 && (
          <div className="bg-white rounded-2xl shadow p-6 text-center">
            <p className="text-gray-500 text-sm mb-1">No tournaments yet.</p>
            <p className="text-gray-400 text-xs">
              Create one to start collecting player registrations.
            </p>
          </div>
        )}

        <div className="space-y-3">
          {tournaments.map((t) => (
            <div key={t.id} className="bg-white rounded-2xl shadow p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {t.team_logo_url ? (
                    <img
                      src={t.team_logo_url}
                      alt={t.tournament_name}
                      className="w-11 h-11 rounded-full object-cover border border-gray-200 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-brand-navy/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-brand-navy font-bold text-sm">
                        {t.sport?.[0]?.toUpperCase() || '?'}
                      </span>
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-brand-navy truncate">{t.tournament_name}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {t.sport}
                      {t.team_name ? ` · Hosted by ${t.team_name}` : ''}
                      {t.season ? ` · ${t.season}` : ''}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${
                    t.is_open ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {t.is_open ? 'Open' : 'Closed'}
                </span>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <Link
                  to={`/dashboard/tournaments/${t.id}/edit`}
                  className="flex-1 text-center text-sm font-medium text-brand-royal border border-brand-royal/30 rounded-lg py-2"
                >
                  Edit Setup
                </Link>
                <Link
                  to={`/dashboard/tournaments/${t.id}/players`}
                  className="flex-1 text-center text-sm font-medium text-white bg-brand-navy rounded-lg py-2"
                >
                  Manage Players
                </Link>
              </div>
              <button
                onClick={() => copyLink(t.id)}
                className="w-full mt-2 text-center text-xs font-medium text-gray-500 border border-dashed border-gray-300 rounded-lg py-2"
              >
                {copiedId === t.id ? '✓ Registration link copied!' : 'Copy player registration link'}
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
