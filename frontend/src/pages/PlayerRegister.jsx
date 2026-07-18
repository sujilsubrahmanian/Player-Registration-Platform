import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { uploadFile, buildStoragePath } from '../lib/storage'
import BrandMark from '../components/BrandMark'

export default function PlayerRegister() {
  const { tournamentId } = useParams()

  const [tournament, setTournament] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [playerRole, setPlayerRole] = useState('')
  const [jerseyNumber, setJerseyNumber] = useState('')
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [paymentProofFile, setPaymentProofFile] = useState(null)
  const [paymentProofPreview, setPaymentProofPreview] = useState(null)

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    loadTournament()
  }, [tournamentId])

  async function loadTournament() {
    setLoading(true)
    const { data, error } = await supabase
      .from('tournaments')
      .select('*')
      .eq('id', tournamentId)
      .single()

    if (error || !data) {
      setLoadError('This registration link is invalid or the tournament no longer exists.')
      setLoading(false)
      return
    }
    setTournament(data)
    if (data.role_options?.length) setPlayerRole(data.role_options[0])
    setLoading(false)
  }

  function handlePhotoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  function handleProofChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setPaymentProofFile(file)
    setPaymentProofPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError(null)

    const fc = tournament.field_config
    const needsPayment = fc.payment && Number(tournament.registration_fee) > 0

    if (fc.photo && !photoFile) {
      setSubmitError('Please add a photo before submitting.')
      return
    }
    if (needsPayment && !paymentProofFile) {
      setSubmitError('Please upload your payment screenshot before submitting.')
      return
    }

    setSubmitting(true)
    try {
      let photoUrl = null
      let proofUrl = null

      if (photoFile) {
        photoUrl = await uploadFile(
          'player-photos',
          buildStoragePath(`tournament-${tournamentId}`, photoFile),
          photoFile
        )
      }
      if (paymentProofFile) {
        proofUrl = await uploadFile(
          'payment-proofs',
          buildStoragePath(`tournament-${tournamentId}`, paymentProofFile),
          paymentProofFile
        )
      }

      const extraFields = {}
      if (fc.jersey_number && jerseyNumber) extraFields.jersey_number = jerseyNumber

      const { error } = await supabase.from('players').insert({
        tournament_id: tournamentId,
        full_name: fullName,
        phone,
        email: fc.email ? email || null : null,
        player_role: fc.role ? playerRole : null,
        photo_url: photoUrl,
        extra_fields: extraFields,
        payment_status: needsPayment ? 'pending' : 'not_required',
        payment_proof_url: proofUrl,
        added_by_organizer: false,
      })

      if (error) throw error
      setDone(true)
    } catch (err) {
      setSubmitError(err?.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>
    )
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-brand-cream flex items-center justify-center px-6">
        <div className="max-w-sm w-full bg-white rounded-2xl shadow p-6 text-center">
          <h1 className="text-lg font-bold text-red-600 mb-2">Registration Unavailable</h1>
          <p className="text-sm text-gray-600">{loadError}</p>
        </div>
      </div>
    )
  }

  if (!tournament.is_open) {
    return (
      <div className="min-h-screen bg-brand-cream flex items-center justify-center px-6">
        <div className="max-w-sm w-full bg-white rounded-2xl shadow p-6 text-center">
          <h1 className="text-lg font-bold text-brand-navy mb-2">Registration Closed</h1>
          <p className="text-sm text-gray-600">
            {tournament.tournament_name} is no longer accepting player registrations.
          </p>
        </div>
      </div>
    )
  }

  if (done) {
    return (
      <div className="min-h-screen bg-brand-cream flex items-center justify-center px-6">
        <div className="max-w-sm w-full bg-white rounded-2xl shadow p-6 text-center">
          <BrandMark size={48} />
          <h1 className="text-lg font-bold text-brand-navy mt-4 mb-2">You're registered! 🎉</h1>
          <p className="text-sm text-gray-600">
            Thanks, {fullName}. Your registration for <b>{tournament.tournament_name}</b> has been
            received.
            {tournament.field_config.payment && Number(tournament.registration_fee) > 0 && (
              <> The organizer will confirm your payment shortly.</>
            )}
          </p>
        </div>
      </div>
    )
  }

  const fc = tournament.field_config
  const needsPayment = fc.payment && Number(tournament.registration_fee) > 0

  return (
    <div className="min-h-screen bg-brand-cream pb-16">
      <header className="bg-brand-gradient px-4 py-6">
        <div className="max-w-md mx-auto flex flex-col items-center text-center">
          {tournament.team_logo_url ? (
            <img
              src={tournament.team_logo_url}
              alt={tournament.tournament_name}
              className="w-14 h-14 rounded-full object-cover border-2 border-brand-gold/70"
            />
          ) : (
            <BrandMark size={52} />
          )}
          <h1 className="text-white text-lg font-bold mt-3">{tournament.tournament_name}</h1>
          <p className="text-white/60 text-sm">
            {tournament.sport}
            {tournament.team_name ? ` · Hosted by ${tournament.team_name}` : ''}
            {tournament.season ? ` · ${tournament.season}` : ''}
          </p>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-5">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-5 space-y-4">
          <h2 className="text-sm font-bold text-brand-navy uppercase tracking-wide">
            Player Details
          </h2>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Full Name *</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Phone Number *</label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal"
              placeholder="+91 9XXXXXXXXX"
            />
          </div>

          {fc.email && (
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal"
              />
            </div>
          )}

          {fc.role && (
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Player Role *</label>
              <select
                required
                value={playerRole}
                onChange={(e) => setPlayerRole(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal bg-white"
              >
                {tournament.role_options.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          )}

          {fc.jersey_number && (
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">
                Jersey Number
              </label>
              <input
                type="number"
                value={jerseyNumber}
                onChange={(e) => setJerseyNumber(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal"
              />
            </div>
          )}

          {fc.photo && (
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Photo *</label>
              <div className="flex items-center gap-3">
                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="preview"
                    className="w-16 h-16 rounded-full object-cover border border-gray-200"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="text-sm"
                />
              </div>
            </div>
          )}

          {needsPayment && (
            <div className="pt-2 border-t border-gray-100 space-y-3">
              <h2 className="text-sm font-bold text-brand-navy uppercase tracking-wide">
                Registration Payment — ₹{tournament.registration_fee}
              </h2>
              {tournament.qr_code_url ? (
                <div className="text-center">
                  <img
                    src={tournament.qr_code_url}
                    alt="Payment QR"
                    className="w-40 h-40 mx-auto rounded-lg border border-gray-200 object-cover"
                  />
                  <p className="text-xs text-gray-400 mt-2">
                    Scan to pay, then upload a screenshot of the payment below.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-gray-400">
                  Contact the organizer directly for payment instructions.
                </p>
              )}
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">
                  Payment Screenshot *
                </label>
                <div className="flex items-center gap-3">
                  {paymentProofPreview && (
                    <img
                      src={paymentProofPreview}
                      alt="proof preview"
                      className="w-16 h-16 rounded-lg object-cover border border-gray-200"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProofChange}
                    className="text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {submitError && (
            <p className="text-red-600 text-sm bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-brand-gold text-brand-navy font-semibold rounded-lg py-3 disabled:opacity-60"
          >
            {submitting ? 'Submitting…' : 'Complete Registration'}
          </button>
        </form>
      </main>
    </div>
  )
}
