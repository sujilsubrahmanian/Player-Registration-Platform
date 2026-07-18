import { FormEvent, useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../lib/AuthContext'
import { uploadFile, buildStoragePath } from '../lib/storage'
import { FieldConfig, Tournament } from '../types'
import CricketBallIcon from '../components/CricketBallIcon'

const DEFAULT_FIELD_CONFIG: FieldConfig = {
  photo: true,
  role: true,
  payment: true,
  email: false,
  jersey_number: false,
}

const FIELD_LABELS: Record<keyof FieldConfig, string> = {
  photo: 'Player photo',
  role: 'Player role (batsman, bowler, etc.)',
  payment: 'Registration payment',
  email: 'Email address',
  jersey_number: 'Jersey number',
}

export default function TournamentForm() {
  const { id } = useParams() // undefined => creating new
  const isNew = !id
  const { profile } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [teamName, setTeamName] = useState('')
  const [sport, setSport] = useState('Cricket')
  const [tournamentName, setTournamentName] = useState('')
  const [season, setSeason] = useState('')
  const [registrationFee, setRegistrationFee] = useState('0')
  const [isOpen, setIsOpen] = useState(true)
  const [fieldConfig, setFieldConfig] = useState<FieldConfig>(DEFAULT_FIELD_CONFIG)
  const [roleOptionsText, setRoleOptionsText] = useState('Batsman, Bowler, All-rounder, Wicket-keeper')

  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [qrFile, setQrFile] = useState<File | null>(null)
  const [qrPreview, setQrPreview] = useState<string | null>(null)

  const [registrationLink, setRegistrationLink] = useState<string | null>(null)

  useEffect(() => {
    if (!isNew) loadTournament(id!)
  }, [id])

  async function loadTournament(tournamentId: string) {
    setLoading(true)
    const { data, error } = await supabase
      .from('tournaments')
      .select('*')
      .eq('id', tournamentId)
      .single()
    if (error || !data) {
      setError('Could not load this tournament.')
      setLoading(false)
      return
    }
    const t = data as Tournament
    setTeamName(t.team_name)
    setSport(t.sport)
    setTournamentName(t.tournament_name || '')
    setSeason(t.season || '')
    setRegistrationFee(String(t.registration_fee ?? 0))
    setIsOpen(t.is_open)
    setFieldConfig({ ...DEFAULT_FIELD_CONFIG, ...t.field_config })
    setRoleOptionsText((t.role_options || []).join(', '))
    setLogoPreview(t.team_logo_url)
    setQrPreview(t.qr_code_url)
    setRegistrationLink(`${window.location.origin}/register/${t.id}`)
    setLoading(false)
  }

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  function handleQrChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setQrFile(file)
    setQrPreview(URL.createObjectURL(file))
  }

  function toggleField(key: keyof FieldConfig) {
    setFieldConfig((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!profile) return
    setError(null)
    setSaving(true)

    try {
      let logoUrl = logoPreview && !logoFile ? logoPreview : null
      let qrUrl = qrPreview && !qrFile ? qrPreview : null

      if (logoFile) {
        logoUrl = await uploadFile(
          'team-assets',
          buildStoragePath(`logos/${profile.id}`, logoFile),
          logoFile
        )
      }
      if (qrFile) {
        qrUrl = await uploadFile(
          'team-assets',
          buildStoragePath(`qr-codes/${profile.id}`, qrFile),
          qrFile
        )
      }

      const roleOptions = roleOptionsText
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean)

      const payload = {
        organizer_id: profile.id,
        team_name: teamName,
        sport,
        tournament_name: tournamentName || null,
        season: season || null,
        team_logo_url: logoUrl,
        qr_code_url: qrUrl,
        registration_fee: Number(registrationFee) || 0,
        is_open: isOpen,
        field_config: fieldConfig,
        role_options: roleOptions.length ? roleOptions : ['Player'],
      }

      if (isNew) {
        const { data, error } = await supabase
          .from('tournaments')
          .insert(payload)
          .select()
          .single()
        if (error) throw error
        setRegistrationLink(`${window.location.origin}/register/${data.id}`)
        navigate(`/dashboard/tournaments/${data.id}/edit`, { replace: true })
      } else {
        const { error } = await supabase.from('tournaments').update(payload).eq('id', id)
        if (error) throw error
        setRegistrationLink(`${window.location.origin}/register/${id}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>
  }

  return (
    <div className="min-h-screen bg-gray-100 pb-16">
      <div className="bg-stadium-gradient px-4 pt-6 pb-8 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-10 -left-10 w-56 h-56 rounded-full bg-brand-sky/20 blur-3xl" />
        <div className="max-w-2xl mx-auto relative">
          <Link to="/dashboard" className="text-white/70 text-sm mb-2 inline-block">
            ← Back to dashboard
          </Link>
          <div className="flex items-center gap-3">
            <CricketBallIcon className="w-9 h-9" />
            <h1 className="text-white text-xl font-bold">
              {isNew ? 'New Tournament' : 'Edit Tournament'}
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 -mt-4">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-5 space-y-6">
          {/* Basic info */}
          <section className="space-y-4">
            <h2 className="text-sm font-bold text-brand-navy uppercase tracking-wide">
              Team &amp; Tournament
            </h2>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Team Name *</label>
              <input
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-sky"
                placeholder="e.g. Sowhritham Strikers"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Sport *</label>
              <input
                required
                value={sport}
                onChange={(e) => setSport(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-sky"
                placeholder="Cricket"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">
                Tournament Name (optional)
              </label>
              <input
                value={tournamentName}
                onChange={(e) => setTournamentName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-sky"
                placeholder="e.g. MGD Cup"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">
                Season (optional)
              </label>
              <input
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-sky"
                placeholder="e.g. Season 1, 2026"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Team Logo (optional)</label>
              <div className="flex items-center gap-3">
                {logoPreview && (
                  <img
                    src={logoPreview}
                    alt="Logo preview"
                    className="w-14 h-14 rounded-full object-cover border border-gray-200"
                  />
                )}
                <input type="file" accept="image/*" onChange={handleLogoChange} className="text-sm" />
              </div>
            </div>
          </section>

          {/* Registration fee & payment QR */}
          <section className="space-y-4 pt-2 border-t border-gray-100">
            <h2 className="text-sm font-bold text-brand-navy uppercase tracking-wide">
              Registration Fee
            </h2>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">
                Fee amount (₹, 0 = free)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={registrationFee}
                onChange={(e) => setRegistrationFee(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </div>
            {Number(registrationFee) > 0 && (
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">
                  Your Payment QR Code (UPI etc.)
                </label>
                <div className="flex items-center gap-3">
                  {qrPreview && (
                    <img
                      src={qrPreview}
                      alt="QR preview"
                      className="w-16 h-16 rounded-lg object-cover border border-gray-200"
                    />
                  )}
                  <input type="file" accept="image/*" onChange={handleQrChange} className="text-sm" />
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Players will see this QR to pay, then upload a screenshot as proof.
                </p>
              </div>
            )}
          </section>

          {/* Player roles */}
          <section className="space-y-2 pt-2 border-t border-gray-100">
            <h2 className="text-sm font-bold text-brand-navy uppercase tracking-wide">
              Player Roles
            </h2>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Comma-separated list players can choose from
            </label>
            <input
              value={roleOptionsText}
              onChange={(e) => setRoleOptionsText(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-sky"
              placeholder="Batsman, Bowler, All-rounder, Wicket-keeper"
            />
          </section>

          {/* Field config toggles */}
          <section className="space-y-2 pt-2 border-t border-gray-100">
            <h2 className="text-sm font-bold text-brand-navy uppercase tracking-wide">
              Required Fields
            </h2>
            <p className="text-xs text-gray-400 mb-2">
              Choose what players must fill in when registering.
            </p>
            <div className="space-y-2">
              {(Object.keys(FIELD_LABELS) as (keyof FieldConfig)[]).map((key) => (
                <label
                  key={key}
                  className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2.5"
                >
                  <span className="text-sm text-gray-700">{FIELD_LABELS[key]}</span>
                  <input
                    type="checkbox"
                    checked={fieldConfig[key]}
                    onChange={() => toggleField(key)}
                    className="w-5 h-5 accent-brand-blue"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Open/closed */}
          <section className="pt-2 border-t border-gray-100">
            <label className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2.5">
              <span className="text-sm text-gray-700 font-medium">
                Registration is open (players can sign up)
              </span>
              <input
                type="checkbox"
                checked={isOpen}
                onChange={(e) => setIsOpen(e.target.checked)}
                className="w-5 h-5 accent-brand-blue"
              />
            </label>
          </section>

          {error && (
            <p className="text-red-600 text-sm bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-brand-blue to-brand-sky text-white font-semibold rounded-lg py-3 shadow-lg shadow-brand-blue/30 disabled:opacity-60"
          >
            {saving ? 'Saving…' : isNew ? 'Create Tournament' : 'Save Changes'}
          </button>
        </form>

        {registrationLink && (
          <div className="bg-white rounded-2xl shadow p-5 mt-4">
            <h2 className="text-sm font-bold text-brand-navy uppercase tracking-wide mb-2">
              Player Registration Link
            </h2>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={registrationLink}
                className="flex-1 text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-600"
              />
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(registrationLink)}
                className="text-sm font-semibold text-white bg-brand-navy rounded-lg px-3 py-2 flex-shrink-0"
              >
                Copy
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Share this link with players so they can register directly.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
