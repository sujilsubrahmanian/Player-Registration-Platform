import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Player, Tournament } from '../types'

export default function ManagePlayers() {
  const { id } = useParams()
  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)

  useEffect(() => {
    if (id) load(id)
  }, [id])

  async function load(tournamentId: string) {
    setLoading(true)
    const [{ data: t }, { data: p }] = await Promise.all([
      supabase.from('tournaments').select('*').eq('id', tournamentId).single(),
      supabase
        .from('players')
        .select('*')
        .eq('tournament_id', tournamentId)
        .order('created_at', { ascending: false }),
    ])
    if (t) setTournament(t as Tournament)
    if (p) setPlayers(p as Player[])
    setLoading(false)
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return players
    return players.filter(
      (p) => p.full_name.toLowerCase().includes(q) || p.phone.includes(q)
    )
  }, [players, search])

  const stats = useMemo(
    () => ({
      total: players.length,
      paid: players.filter((p) => p.payment_status === 'paid').length,
      pending: players.filter((p) => p.payment_status === 'pending').length,
    }),
    [players]
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-brand-slate bg-brand-paper">
        Loading…
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-brand-paper pb-16">
      <div className="bg-pitch-gradient px-4 pt-6 pb-9 relative overflow-hidden safe-top">
        <div className="pointer-events-none absolute -top-10 -right-10 w-56 h-56 rounded-full bg-brand-turf/20 blur-3xl" />
        <div className="max-w-2xl mx-auto relative">
          <Link to="/dashboard" className="text-white/60 text-sm mb-2 inline-block">
            ← Back to dashboard
          </Link>
          <h1 className="text-white text-2xl font-display font-bold truncate">
            {tournament?.tournament_name || tournament?.team_name || 'Players'}
          </h1>
          <p className="text-brand-gold text-sm mt-1">Manage Players</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 -mt-5">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="card p-3 text-center">
            <p className="text-xl font-display font-bold text-brand-forest">{stats.total}</p>
            <p className="text-xs text-gray-400">Total</p>
          </div>
          <div className="card p-3 text-center">
            <p className="text-xl font-display font-bold text-brand-turf">{stats.paid}</p>
            <p className="text-xs text-gray-400">Paid</p>
          </div>
          <div className="card p-3 text-center">
            <p className="text-xl font-display font-bold text-brand-gold">{stats.pending}</p>
            <p className="text-xs text-gray-400">Pending</p>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or phone"
            className="input-field"
          />
          <button
            onClick={() => setShowAddForm((s) => !s)}
            className="bg-brand-turf text-white text-sm font-semibold rounded-lg px-4 py-2.5 flex-shrink-0"
          >
            {showAddForm ? 'Close' : '+ Add'}
          </button>
        </div>

        {showAddForm && tournament && (
          <AddPlayerForm
            tournament={tournament}
            onAdded={(p) => {
              setPlayers((prev) => [p, ...prev])
              setShowAddForm(false)
            }}
          />
        )}

        {filtered.length === 0 && (
          <div className="card p-6 text-center">
            <p className="text-brand-slate text-sm">
              {players.length === 0 ? 'No players registered yet.' : 'No players match your search.'}
            </p>
          </div>
        )}

        <div className="space-y-2">
          {filtered.map((p) => (
            <Link
              key={p.id}
              to={`/dashboard/tournaments/${id}/players/${p.id}`}
              className="card p-3 flex items-center gap-3"
            >
              {p.photo_url ? (
                <img src={p.photo_url} alt={p.full_name} className="w-11 h-11 rounded-full object-cover flex-shrink-0" />
              ) : (
                <div className="w-11 h-11 rounded-full bg-brand-forest/5 flex items-center justify-center flex-shrink-0 text-brand-forest font-display font-bold">
                  {p.full_name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-brand-forest truncate">
                  {p.player_no ? `#${p.player_no} ` : ''}
                  {p.full_name}
                </p>
                <p className="text-xs text-brand-slate truncate">
                  {p.player_role || 'Player'} · {p.phone}
                </p>
              </div>
              <span
                className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${
                  p.payment_status === 'paid'
                    ? 'bg-brand-turf/10 text-brand-turf'
                    : p.payment_status === 'not_required'
                    ? 'bg-gray-100 text-gray-500'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {p.payment_status === 'not_required' ? 'Free' : p.payment_status === 'paid' ? 'Paid' : 'Pending'}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

function AddPlayerForm({
  tournament,
  onAdded,
}: {
  tournament: Tournament
  onAdded: (p: Player) => void
}) {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [playerRole, setPlayerRole] = useState(tournament.role_options?.[0] || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    const { data, error } = await supabase
      .from('players')
      .insert({
        tournament_id: tournament.id,
        full_name: fullName.trim(),
        phone: phone.trim(),
        player_role: playerRole || null,
        payment_status: 'not_required',
        added_by_organizer: true,
      })
      .select()
      .single()
    setSaving(false)
    if (error) {
      setError(error.message)
      return
    }
    onAdded(data as Player)
    setFullName('')
    setPhone('')
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4 mb-4 space-y-3">
      <h3 className="text-sm font-bold text-brand-forest uppercase tracking-wide">Add Player Manually</h3>
      <div>
        <label className="label">Full Name *</label>
        <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" />
      </div>
      <div>
        <label className="label">Phone *</label>
        <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" />
      </div>
      {tournament.role_options?.length > 0 && (
        <div>
          <label className="label">Role</label>
          <select value={playerRole} onChange={(e) => setPlayerRole(e.target.value)} className="input-field">
            {tournament.role_options.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      )}
      {error && <p className="text-brand-rose text-sm">{error}</p>}
      <button type="submit" disabled={saving} className="btn-primary">
        {saving ? 'Adding…' : 'Add Player'}
      </button>
    </form>
  )
}
