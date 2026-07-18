import { Link } from 'react-router-dom'
import BrandMark from '../components/BrandMark'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-gradient">
      <div className="flex-1 flex flex-col justify-center items-center px-6 text-center">
        <BrandMark size={64} />
        <h1 className="text-white text-2xl font-bold tracking-tight mt-5">
          Player Registration Platform
        </h1>
        <span className="brand-underline my-3" />
        <p className="text-white/60 text-sm mb-10">Team Registration &amp; Auction Management</p>

        <div className="w-full max-w-xs space-y-3">
          <Link
            to="/login"
            className="block w-full bg-brand-gold text-brand-navy font-semibold rounded-lg py-3 active:bg-brand-goldDark transition"
          >
            Organizer / Admin Login
          </Link>
          <p className="text-white/50 text-sm mt-4">
            Players: use the registration link shared by your organizer.
          </p>
        </div>
      </div>
    </div>
  )
}
