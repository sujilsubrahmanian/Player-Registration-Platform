import { Link } from 'react-router-dom'
import CricketBallIcon from '../components/CricketBallIcon'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-stadium-gradient px-6 text-center relative overflow-hidden">
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[140%] h-40 bg-brand-sky/10 blur-3xl rounded-full" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 w-72 h-72 rounded-full bg-brand-yellow/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-20 w-72 h-72 rounded-full bg-brand-sky/20 blur-3xl" />

      <CricketBallIcon className="w-16 h-16 mb-4 drop-shadow-xl relative" />
      <h1 className="text-3xl font-extrabold text-white mb-2 tracking-tight relative">
        Player Registration Platform
      </h1>
      <p className="text-brand-yellow font-medium mb-10 relative">
        Team Registration &amp; Auction Management
      </p>

      <div className="w-full max-w-xs space-y-3 relative">
        <Link
          to="/login"
          className="block w-full bg-gradient-to-r from-brand-blue to-brand-sky text-white font-semibold rounded-xl py-3 shadow-lg shadow-brand-blue/40 hover:shadow-brand-blue/60 transition"
        >
          Organizer / Admin Login
        </Link>
        <p className="text-white/60 text-sm mt-4">
          Players: use the registration link shared by your organizer.
        </p>
      </div>
    </div>
  )
}
