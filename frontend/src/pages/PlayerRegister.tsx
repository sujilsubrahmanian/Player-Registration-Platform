import { FormEvent, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { uploadFile, buildStoragePath } from '../lib/storage'
import { Tournament } from '../types'
import Logo from '../components/Logo'

export default function PlayerRegister() {
  const { tournamentId } = useParams()

  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  // Base fields — every player fills these, never a team name.
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [playerRole, setPlayerRole] = useState('')
  const [jerseyNumber, setJerseyNumber] = useState('')

  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [proofPreview, setProofPreview] = useState<string | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (tournamentId) loadTournament(tournamentId)
  }, [tournamentId])

  async function loadTournament(id: string) {
    setLoading(true)
    const { data, error } = await supabase.from('tournaments').select('*').eq('id', id).single()
    if (error || !data) {
      setLoadError('This registration link is invalid or the tournament no longer exists.')
      setLoading(false)
      return
    }
    const t = data as Tournament
    setTournament(t)
    if (t.role_options?.length) setPlayerRole(t.role_options[0])
    setLoading(false)
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  function handleProofChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setProofFile(file)
    setProofPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!tournament) return
    setSubmitError(null)

    const cfg = tournament.field_config
    const feeApplies = cfg.payment && tournament.registration_fee > 0
    if (feeApplies && !proofFile) {
      setSubmitError('Please upload your payment screenshot before submitting.')
      return
    }
    if (cfg.photo && !photoFile) {
      setSubmitError('Please add a photo before submitting.')
      return
    }

    setSubmitting(true)
    try {
      let photoUrl: string | null = null
      let proofUrl: string | null = null

      if (photoFile) {
        photoUrl = await uploadFile(
          'player-photos',
          buildStoragePath(`${tournament.id}`, photoFile),
          photoFile
        )
      }
      if (proofFile) {
        proofUrl = await uploadFile(
          'payment-proofs',
          buildStoragePath(`${tournament.id}`, proofFile),
          proofFile
        )
      }

      const payload = {
        tournament_id: tournament.id,
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: cfg.email && email ? email.trim() : null,
        player_role: cfg.role && playerRole ? playerRole : null,
        extra_fields: cfg.jersey_number && jerseyNumber ? { jersey_number: jerseyNumber } : {},
        photo_url: photoUrl,
        payment_status: feeApplies ? 'pending' : 'not_required',
        payment_proof_url: proofUrl,
        added_by_organizer: false,
      }

      const { error } = await supabase.from('players').insert(payload)
      if (error) throw error
      setDone(true)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-brand-slate bg-brand-paper">
        Loading…
      </div>
    )
  }

  if (loadError || !tournament) {
    return (
      <div className="min-h-screen bg-brand-paper px-4 py-8 flex items-center safe-top safe-bottom">
        <div className="max-w-md mx-auto card p-6 text-center w-full">
          <Logo className="w-10 h-10 mx-auto mb-3" variant="dark" />
          <h1 className="text-lg font-display font-bold text-brand-rose mb-2">Registration unavailable</h1>
          <p className="text-sm text-brand-slate">{loadError}</p>
        </div>
      </div>
    )
  }

  if (!tournament.is_open) {
    return (
      <div className="min-h-screen bg-brand-paper px-4 py-8 flex items-center safe-top safe-bottom">
        <div className="max-w-md mx-auto card p-6 text-center w-full">
          <Logo className="w-10 h-10 mx-auto mb-3" variant="dark" />
          <h1 className="text-lg font-display font-bold text-brand-forest mb-2">Registrations are closed</h1>
          <p className="text-sm text-brand-slate">
            {tournament.tournament_name || tournament.team_name} is no longer accepting new players.
          </p>
        </div>
      </div>
    )
  }

  if (done) {
    return (
      <div className="min-h-screen bg-brand-paper px-4 py-8 flex items-center safe-top safe-bottom">
        <div className="max-w-md mx-auto card p-6 text-center w-full">
          <div className="w-14 h-14 rounded-full bg-brand-turf/10 flex items-center justify-center mx-auto mb-3">
            <svg viewBox="0 0 24 24" className="w-7 h-7 text-brand-turf" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-lg font-display font-bold text-brand-forest mb-2">You're registered!</h1>
          <p className="text-sm text-brand-slate">
            Thanks, {fullName.split(' ')[0]}. The organizer will reach out with next steps
            {tournament.field_config.payment && tournament.registration_fee > 0
              ? ' once your payment is confirmed.'
              : '.'}
          </p>
        </div>
      </div>
    )
  }

  const cfg = tournament.field_config
  const feeApplies = cfg.payment && tournament.registration_fee > 0

  return (
    <div className="min-h-screen bg-brand-paper pb-16">
      <div className="bg-pitch-gradient px-4 pt-8 pb-10 relative overflow-hidden safe-top text-center">
        <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-56 bg-brand-turf/15 blur-3xl rounded-full" />
        <div className="max-w-md mx-auto relative flex flex-col items-center">
          {tournament.team_logo_url ? (
            <img
              src={tournament.team_logo_url}
              alt={tournament.team_name}
              className="w-14 h-14 rounded-full object-cover border-2 border-white/20 mb-3"
            />
          ) : (
            <Logo className="w-12 h-12 mb-3" variant="light" />
          )}
          <h1 className="text-white text-xl font-display font-bold">
            {tournament.tournament_name || tournament.team_name}
          </h1>
          <p className="text-brand-gold text-sm mt-1">
            {tournament.sport}
            {tournament.season ? ` · ${tournament.season}` : ''} · Player Registration
          </p>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 -mt-5">
        <form onSubmit={handleSubmit} className="card p-5 space-y-5">
          <section className="space-y-4">
            <div>
              <label className="label">Full Name *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
                placeholder="Your full name"
              />
            </div>
            <div>
              <label className="label">Phone Number *</label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field"
                placeholder="+91 9XXXXXXXXX"
              />
            </div>
            {cfg.email && (
              <div>
                <label className="label">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="you@example.com"
                />
              </div>
            )}
            {cfg.role && tournament.role_options?.length > 0 && (
              <div>
                <label className="label">Player Role *</label>
                <select
                  required
                  value={playerRole}
                  onChange={(e) => setPlayerRole(e.target.value)}
                  className="input-field"
                >
                  {tournament.role_options.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {cfg.jersey_number && (
              <div>
                <label className="label">Preferred Jersey Number</label>
                <input
                  type="number"
                  min="0"
                  value={jerseyNumber}
                  onChange={(e) => setJerseyNumber(e.target.value)}
                  className="input-field"
                  placeholder="e.g. 7"
                />
              </div>
            )}
            {cfg.photo && (
              <div>
                <label className="label">Your Photo *</label>
                <div className="flex items-center gap-3">
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt="Preview"
                      className="w-16 h-16 rounded-full object-cover border border-brand-line"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-brand-paper border border-dashed border-brand-line" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoChange}
                    className="text-sm"
                  />
                </div>
              </div>
            )}
          </section>

          {feeApplies && (
            <section className="space-y-3 pt-3 border-t border-brand-line">
              <h2 className="text-sm font-bold text-brand-forest uppercase tracking-wide">
                Registration Fee: ₹{tournament.registration_fee}
              </h2>
              {tournament.qr_code_url ? (
                <div className="flex flex-col items-center bg-brand-paper rounded-xl p-4">
                  <img
                    src={tournament.qr_code_url}
                    alt="Payment QR"
                    className="w-40 h-40 object-contain rounded-lg border border-brand-line bg-white"
                  />
                  <p className="text-xs text-gray-400 mt-2 text-center">
                    Scan to pay, then upload a screenshot below as proof.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-gray-400">
                  Contact the organizer for payment details, then upload your proof below.
                </p>
              )}
              <div>
                <label className="label">Payment Screenshot *</label>
                <div className="flex items-center gap-3">
                  {proofPreview && (
                    <img
                      src={proofPreview}
                      alt="Proof preview"
                      className="w-14 h-14 rounded-lg object-cover border border-brand-line"
                    />
                  )}
                  <input type="file" accept="image/*" onChange={handleProofChange} className="text-sm" />
                </div>
              </div>
            </section>
          )}

          {submitError && (
            <p className="text-brand-rose text-sm bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {submitError}
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Submitting…' : 'Register'}
          </button>
        </form>
      </div>
    </div>
  )
}
