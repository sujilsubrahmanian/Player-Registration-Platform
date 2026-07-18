import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function ManagePlayers() {
  const { id } = useParams()
  const [tournament, setTournament] = useState(null)
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [showAddForm, setShowAddForm] = useState(false)
  const [addName, setAddName] = useState('')
  const [addPhone, setAddPhone] = useState('')
  const [addRole, setAddRole] = useState('')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    loadData()
  }, [id])

  async function loadData() {
    setLoading(true)
    const [{ data: t, error: tErr }, { data: p, error: pErr }] = await Promise.all([
      supabase.from('tournaments').select('*').eq('id', id).single(),
      supabase
        .from('players')
        .select('*')
        .eq('tournament_id', id)
        .order('created_at', { ascending: true }),
    ])
    if (tErr || !t) {
      setError('Could not load this tournament.')
      setLoading(false)
      return
    }
    setTournament(t)
    setPlayers(p || [])
    if (t.role_options?.length) setAddRole(t.role_options[0])
    setLoading(false)
  }

  async function updatePlayerNo(playerId, value) {
    const num = value === '' ? null : Number(value)
    setPlayers((prev) => prev.map((pl) => (pl.id === playerId ? { ...pl, player_no: num } : pl)))
    await supabase.from('players').update({ player_no: num }).eq('id', playerId)
  }

  async function updatePaymentStatus(playerId, status) {
    setPlayers((prev) =>
      prev.map((pl) => (pl.id === playerId ? { ...pl, payment_status: status } : pl))
    )
    await supabase.from('players').update({ payment_status: status }).eq('id', playerId)
  }

  async function deletePlayer(playerId) {
    if (!window.confirm('Remove this player from the tournament?')) return
    setPlayers((prev) => prev.filter((pl) => pl.id !== playerId))
    await supabase.from('players').delete().eq('id', playerId)
  }

  async function handleAddPlayer(e) {
    e.preventDefault()
    setAdding(true)
    const { data, error } = await supabase
      .from('players')
      .insert({
        tournament_id: id,
        full_name: addName,
        phone: addPhone,
        player_role: tournament.field_config.role ? addRole : null,
        added_by_organizer: true,
        payment_status: 'not_required',
      })
      .select()
      .single()
    setAdding(false)
    if (!error && data) {
      setPlayers((prev) => [...prev, data])
      setAddName('')
      setAddPhone('')
      setShowAddForm(false)
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>
  }

  if (error) {
    return (
      <div className="min-h-screen bg-brand-cream flex items-center justify-center px-6">
        <div className="max-w-sm w-full bg-white rounded-2xl shadow p-6 text-center">
          <h1 className="text-lg font-bold text-red-600 mb-2">{error}</h1>
        </div>
      </div>
    )
  }

  const paidCount = players.filter((p) => p.payment_status === 'paid').length

  return (
    <div className="min-h-screen bg-brand-cream pb-16">
      <header className="bg-brand-gradient px-4 py-4">
        <div className="max-w-3xl mx-auto">
          <Link to="/dashboard" className="text-white/60 text-sm mb-2 inline-block">
            ← Back to dashboard
          </Link>
          <h1 className="text-white text-lg font-bold">{tournament.tournament_name}</h1>
          <p className="text-white/50 text-sm">
            {players.length} registered
            {tournament.field_config.payment && Number(tournament.registration_fee) > 0
              ? ` · ${paidCount} paid`
              : ''}
          </p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-brand-navy">Players</h2>
          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="bg-brand-gold text-brand-navy text-sm font-semibold rounded-lg px-4 py-2"
          >
            {showAddForm ? 'Cancel' : '+ Add Player Manually'}
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddPlayer}
            className="bg-white rounded-2xl shadow p-4 mb-4 space-y-3"
          >
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Full Name *</label>
              <input
                required
                value={addName}
                onChange={(e) => setAddName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-royal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Phone *</label>
              <input
                required
                value={addPhone}
                onChange={(e) => setAddPhone(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-royal"
              />
            </div>
            {tournament.field_config.role && (
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">Role</label>
                <select
                  value={addRole}
                  onChange={(e) => setAddRole(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-royal bg-white"
                >
                  {tournament.role_options.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <button
              type="submit"
              disabled={adding}
              className="w-full bg-brand-navy text-white font-semibold rounded-lg py-2.5 disabled:opacity-60"
            >
              {adding ? 'Adding…' : 'Add Player'}
            </button>
          </form>
        )}

        {players.length === 0 && (
          <div className="bg-white rounded-2xl shadow p-6 text-center">
            <p className="text-gray-500 text-sm">No players registered yet.</p>
            <p className="text-gray-400 text-xs mt-1">
              Share your registration link, or add players manually above.
            </p>
          </div>
        )}

        <div className="space-y-2">
          {players.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl shadow p-3 flex items-center gap-3">
              {p.photo_url ? (
                <img
                  src={p.photo_url}
                  alt={p.full_name}
                  className="w-12 h-12 rounded-full object-cover border border-gray-200 flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-brand-navy/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-brand-navy font-bold text-sm">
                    {p.full_name?.[0]?.toUpperCase()}
                  </span>
                </div>
              )}

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-brand-navy truncate">{p.full_name}</p>
                <p className="text-xs text-gray-500 truncate">
                  {p.phone}
                  {p.player_role ? ` · ${p.player_role}` : ''}
                  {p.added_by_organizer ? ' · added manually' : ''}
                </p>
                {p.payment_proof_url && (
                  <a
                    href={p.payment_proof_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-brand-royal underline"
                  >
                    View payment proof
                  </a>
                )}
              </div>

              <input
                type="number"
                value={p.player_no ?? ''}
                onChange={(e) => updatePlayerNo(p.id, e.target.value)}
                placeholder="#"
                className="w-14 text-center rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-royal"
              />

              <select
                value={p.payment_status}
                onChange={(e) => updatePaymentStatus(p.id, e.target.value)}
                className={`text-xs font-semibold rounded-lg px-2 py-1.5 border-0 ${
                  p.payment_status === 'paid'
                    ? 'bg-green-100 text-green-700'
                    : p.payment_status === 'pending'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                <option value="not_required">Not required</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
              </select>

              <button
                onClick={() => deletePlayer(p.id)}
                className="text-red-500 text-xs font-semibold px-2 flex-shrink-0"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
