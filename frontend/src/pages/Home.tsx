import { Link } from 'react-router-dom'
import Logo from '../components/Logo'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-pitch-gradient px-6 text-center relative overflow-hidden safe-top safe-bottom">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[140%] h-56 bg-brand-turf/10 blur-3xl rounded-full" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 w-72 h-72 rounded-full bg-brand-gold/10 blur-3xl" />

      <Logo className="w-16 h-16 mb-5 drop-shadow-xl relative" variant="light" />
      <h1 className="text-4xl font-display font-bold text-white mb-2 tracking-tight relative">
        PitchList
      </h1>
      <p className="text-brand-gold font-medium mb-1 relative">
        Team Registration &amp; Auction Management
      </p>
      <p className="text-white/50 text-sm mb-10 relative max-w-xs">
        Set up a tournament, share one link, and let players register themselves.
      </p>

      <div className="w-full max-w-xs space-y-3 relative">
        <Link to="/login" className="btn-primary shadow-lg shadow-black/20">
          Organizer / Admin Login
        </Link>
        <p className="text-white/50 text-sm mt-4">
          Players: use the registration link shared by your organizer — no login needed.
        </p>
      </div>
    </div>
  )
}
