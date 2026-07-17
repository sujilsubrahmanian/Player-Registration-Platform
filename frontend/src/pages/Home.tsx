import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-brand-navy px-6 text-center">
      <h1 className="text-2xl font-bold text-white mb-2">Player Registration Platform</h1>
      <p className="text-brand-yellow font-medium mb-8">Team Registration &amp; Auction Management</p>

      <div className="w-full max-w-xs space-y-3">
        <Link
          to="/login"
          className="block w-full bg-brand-yellow text-brand-navy font-semibold rounded-lg py-3"
        >
          Organizer / Admin Login
        </Link>
        <p className="text-white/70 text-sm mt-4">
          Players: use the registration link shared by your organizer.
        </p>
      </div>
    </div>
  )
}
