import { useParams } from 'react-router-dom'

// This page will load the tournament by :tournamentId, render a form
// built dynamically from `tournament.field_config`, handle photo + payment
// proof upload to Supabase Storage, and insert into `players`.
// Full implementation lands in Phase 3.
export default function PlayerRegister() {
  const { tournamentId } = useParams()

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow p-6 text-center">
        <h1 className="text-lg font-bold text-brand-navy mb-2">Player Registration</h1>
        <p className="text-sm text-gray-500">
          Tournament ID: <code>{tournamentId}</code>
        </p>
        <p className="text-sm text-gray-400 mt-4">
          Coming in Phase 3: dynamic form, photo upload, QR payment.
        </p>
      </div>
    </div>
  )
}
