import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../lib/AuthContext'
import { Tournament } from '../types'
import Logo from '../components/Logo'

export default function OrganizerDashboard() {
  const { profile, signOut } = useAuth()
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    if (!profile) return
    loadTournaments()
  }, [profile])

  async function loadTournaments() {
    setLoading(true)
    const { data, error } = await supabase
      .from('tournaments')
      .select('*')
      .eq('organizer_id', profile!.id)
      .order('created_at', { ascending: false })
    if (!error && data) setTournaments(data as Tournament[])
    setLoading(false)
  }

  function copyLink(tournamentId: string) {
    const url = `${window.location.origin}/register/${tournamentId}`
    navigator.clipboard.writeText(url)
    setCopiedId(tournamentId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="min-h-screen bg-brand-paper">
      {/* Header */}
      <div className="bg-pitch-gradient px-4 pt-6 pb-9 relative overflow-hidden safe-top">
        <div className="pointer-events-none absolute -top-10 -right-10 w-56 h-56 rounded-full bg-brand-turf/20 blur-3xl" />
        <div className="max-w-2xl mx-auto flex items-center justify-between relative gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Logo className="w-9 h-9 flex-shrink-0" variant="light" />
            <div className="min-w-0">
              <p className="text-white font-semibold leading-tight truncate">{profile?.full_name}</p>
              <p className="text-white/50 text-xs">Organizer</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="text-white/70 text-sm font-medium px-3 py-1.5 rounded-lg border border-white/15 flex-shrink-0"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 -mt-5 pb-10 safe-bottom">
        <div className="flex items-center justify-between mb-4 gap-3">
          <h2 className="text-xl font-display font-bold text-brand-forest">Your Tournaments</h2>
          <Link
            to="/dashboard/tournaments/new"
            className="bg-brand-turf text-white text-sm font-semibold rounded-lg px-4 py-2 shadow-card flex-shrink-0"
          >
            + New Tournament
          </Link>
        </div>

        {loading && <p className="text-brand-slate text-sm">Loading…</p>}

        {!loading && tournaments.length === 0 && (
          <div className="card p-6 text-center">
            <p className="text-brand-slate text-sm mb-1">No tournaments yet.</p>
            <p className="text-gray-400 text-xs">
              Create one to start collecting player registrations.
            </p>
          </div>
        )}

        <div className="space-y-3">
          {tournaments.map((t) => (
            <div key={t.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {t.team_logo_url ? (
                    <img
                      src={t.team_logo_url}
                      alt={t.team_name}
                      className="w-11 h-11 rounded-full object-cover border border-brand-line flex-shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-brand-forest/5 flex items-center justify-center flex-shrink-0">
                      <Logo className="w-6 h-6" variant="dark" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-brand-forest truncate">{t.team_name}</p>
                    <p className="text-xs text-brand-slate truncate">
                      {t.sport}
                      {t.tournament_name ? ` · ${t.tournament_name}` : ''}
                      {t.season ? ` · ${t.season}` : ''}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${
                    t.is_open
                      ? 'bg-brand-turf/10 text-brand-turf'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {t.is_open ? 'Open' : 'Closed'}
                </span>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <Link
                  to={`/dashboard/tournaments/${t.id}/edit`}
                  className="flex-1 text-center text-sm font-medium text-brand-turf border border-brand-turf/30 rounded-lg py-2"
                >
                  Edit Setup
                </Link>
                <Link
                  to={`/dashboard/tournaments/${t.id}/players`}
                  className="flex-1 text-center text-sm font-medium text-white bg-brand-forest rounded-lg py-2"
                >
                  Manage Players
                </Link>
              </div>
              <button
                onClick={() => copyLink(t.id)}
                className="w-full mt-2 text-center text-xs font-medium text-brand-slate border border-dashed border-brand-line rounded-lg py-2"
              >
                {copiedId === t.id ? '✓ Registration link copied!' : 'Copy player registration link'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
