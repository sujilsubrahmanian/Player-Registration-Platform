import { FormEvent, useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Player, PaymentStatus, Tournament } from '../types'

export default function PlayerProfile() {
  const { id, playerId } = useParams()
  const navigate = useNavigate()

  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [player, setPlayer] = useState<Player | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  // editable fields
  const [playerNo, setPlayerNo] = useState('')
  const [playerRole, setPlayerRole] = useState('')
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('pending')
  const [isSold, setIsSold] = useState(false)
  const [soldPrice, setSoldPrice] = useState('')
  const [soldToTeam, setSoldToTeam] = useState('')

  useEffect(() => {
    if (id && playerId) load(id, playerId)
  }, [id, playerId])

  async function load(tournamentId: string, pid: string) {
    setLoading(true)
    const [{ data: t }, { data: p }] = await Promise.all([
      supabase.from('tournaments').select('*').eq('id', tournamentId).single(),
      supabase.from('players').select('*').eq('id', pid).single(),
    ])
    if (t) setTournament(t as Tournament)
    if (p) {
      const pl = p as Player
      setPlayer(pl)
      setPlayerNo(pl.player_no != null ? String(pl.player_no) : '')
      setPlayerRole(pl.player_role || '')
      setPaymentStatus(pl.payment_status)
      setIsSold(pl.is_sold)
      setSoldPrice(pl.sold_price != null ? String(pl.sold_price) : '')
      setSoldToTeam(pl.sold_to_team || '')
    }
    setLoading(false)
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    if (!player) return
    setError(null)
    setSaving(true)
    setSaved(false)

    const payload = {
      player_no: playerNo ? Number(playerNo) : null,
      player_role: playerRole || null,
      payment_status: paymentStatus,
      is_sold: isSold,
      sold_price: isSold && soldPrice ? Number(soldPrice) : null,
      sold_to_team: isSold && soldToTeam ? soldToTeam : null,
    }

    const { error } = await supabase.from('players').update(payload).eq('id', player.id)
    setSaving(false)
    if (error) {
      setError(error.message)
      return
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function handleDelete() {
    if (!player) return
    if (!confirm(`Remove ${player.full_name} from this tournament? This can't be undone.`)) return
    const { error } = await supabase.from('players').delete().eq('id', player.id)
    if (error) {
      setError(error.message)
      return
    }
    navigate(`/dashboard/tournaments/${id}/players`)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-brand-slate bg-brand-paper">
        Loading…
      </div>
    )
  }

  if (!player) {
    return (
      <div className="min-h-screen bg-brand-paper px-4 py-8 safe-top safe-bottom">
        <div className="max-w-md mx-auto card p-6 text-center">
          <h1 className="text-lg font-display font-bold text-brand-rose mb-2">Player not found</h1>
          <Link to={`/dashboard/tournaments/${id}/players`} className="text-brand-turf text-sm font-semibold">
            ← Back to players
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-brand-paper pb-16">
      <div className="bg-pitch-gradient px-4 pt-6 pb-12 relative overflow-hidden safe-top text-center">
        <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-56 bg-brand-turf/15 blur-3xl rounded-full" />
        <div className="max-w-md mx-auto relative">
          <Link
            to={`/dashboard/tournaments/${id}/players`}
            className="text-white/60 text-sm mb-3 inline-block text-left w-full"
          >
            ← Back to players
          </Link>
          {player.photo_url ? (
            <img
              src={player.photo_url}
              alt={player.full_name}
              className="w-20 h-20 rounded-full object-cover border-2 border-white/20 mx-auto mb-3"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-3 text-white text-2xl font-display font-bold">
              {player.full_name.charAt(0).toUpperCase()}
            </div>
          )}
          <h1 className="text-white text-xl font-display font-bold">{player.full_name}</h1>
          <p className="text-brand-gold text-sm mt-1">
            {player.player_role || 'Player'} · {player.phone}
          </p>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 -mt-6 space-y-4">
        <form onSubmit={handleSave} className="card p-5 space-y-4">
          <h2 className="text-sm font-bold text-brand-forest uppercase tracking-wide">Player Info</h2>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-400 text-xs">Phone</p>
              <p className="text-brand-forest font-medium">{player.phone}</p>
            </div>
            {player.email && (
              <div>
                <p className="text-gray-400 text-xs">Email</p>
                <p className="text-brand-forest font-medium truncate">{player.email}</p>
              </div>
            )}
            <div>
              <p className="text-gray-400 text-xs">Registered</p>
              <p className="text-brand-forest font-medium">
                {player.added_by_organizer ? 'Added by organizer' : 'Self-registered'}
              </p>
            </div>
            <div>
              <p className="text-gray-400 text-xs">Joined</p>
              <p className="text-brand-forest font-medium">
                {new Date(player.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div>
            <label className="label">Player / Auction Number</label>
            <input
              type="number"
              min="0"
              value={playerNo}
              onChange={(e) => setPlayerNo(e.target.value)}
              className="input-field"
              placeholder="e.g. 12"
            />
          </div>

          {tournament && tournament.role_options?.length > 0 && (
            <div>
              <label className="label">Role</label>
              <select value={playerRole} onChange={(e) => setPlayerRole(e.target.value)} className="input-field">
                <option value="">—</option>
                {tournament.role_options.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          )}

          {player.payment_status !== 'not_required' && (
            <div>
              <label className="label">Payment Status</label>
              <div className="flex gap-2">
                {(['pending', 'paid'] as PaymentStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPaymentStatus(s)}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold border ${
                      paymentStatus === s
                        ? s === 'paid'
                          ? 'bg-brand-turf text-white border-brand-turf'
                          : 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white text-gray-600 border-brand-line'
                    }`}
                  >
                    {s === 'paid' ? 'Paid' : 'Pending'}
                  </button>
                ))}
              </div>
              {player.payment_proof_url && (
                <a
                  href={player.payment_proof_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-brand-turf font-medium mt-2 inline-block"
                >
                  View payment screenshot →
                </a>
              )}
            </div>
          )}

          <div className="pt-2 border-t border-brand-line">
            <label className="flex items-center justify-between bg-brand-paper rounded-lg px-3 py-2.5 mb-3">
              <span className="text-sm text-gray-700 font-medium">Sold (auction)</span>
              <input
                type="checkbox"
                checked={isSold}
                onChange={(e) => setIsSold(e.target.checked)}
                className="w-5 h-5 accent-brand-turf"
              />
            </label>
            {isSold && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Sold Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={soldPrice}
                    onChange={(e) => setSoldPrice(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">Sold To</label>
                  <input
                    value={soldToTeam}
                    onChange={(e) => setSoldToTeam(e.target.value)}
                    className="input-field"
                    placeholder="Team name"
                  />
                </div>
              </div>
            )}
          </div>

          {error && (
            <p className="text-brand-rose text-sm bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save Changes'}
          </button>
        </form>

        <button onClick={handleDelete} className="w-full text-center text-sm font-semibold text-brand-rose py-2">
          Remove player from tournament
        </button>
      </div>
    </div>
  )
}
