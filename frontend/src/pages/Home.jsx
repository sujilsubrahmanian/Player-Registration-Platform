import { Link } from 'react-router-dom'
import BrandMark from '../components/BrandMark'

const FEATURES = [
  {
    title: 'Player Registration',
    text: 'Players register themselves with photo, role, and contact details — no login required.',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Auction Management',
    text: 'Track every player, assign auction numbers, and manage your squad from one dashboard.',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M14 3l7 7-8.5 8.5a2 2 0 01-2.8 0l-4.2-4.2a2 2 0 010-2.8L14 3z" strokeLinejoin="round" />
        <path d="M6.5 16.5L3 20" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Secure Payments',
    text: 'Share your payment QR, collect registration fees, and confirm every payment yourself.',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 10h18" strokeLinecap="round" />
      </svg>
    ),
  },
]

const STEPS = [
  { n: '1', title: 'Create a tournament', text: 'Set your sport, season, fee, and which fields players must fill.' },
  { n: '2', title: 'Share the link', text: 'Send the registration link to your players — no app install needed.' },
  { n: '3', title: 'Manage & auction', text: 'Track registrations, confirm payments, and run your auction day.' },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Gradient band: brand touch, not the whole page */}
      <div className="bg-brand-gradient px-6 pt-10 pb-14 text-center relative overflow-hidden">
        {/* subtle sports-jersey style stripe pattern, CSS only, no images */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(115deg, #ffffff 0px, #ffffff 2px, transparent 2px, transparent 26px)',
          }}
        />
        <div className="relative">
          <BrandMark size={60} />
          <h1 className="text-white text-2xl font-bold tracking-tight mt-4">
            Player Registration Platform
          </h1>
          <span className="brand-underline my-3" />
          <p className="text-white/70 text-sm max-w-xs mx-auto">
            Register players, run your auction, manage payments — all in one place.
          </p>
        </div>
      </div>

      {/* Feature highlights on plain white */}
      <div className="px-4 py-8 max-w-md mx-auto w-full">
        <div className="space-y-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex items-start gap-3 bg-brand-cream rounded-xl p-4">
              <div className="text-brand-royal flex-shrink-0 mt-0.5">{f.icon}</div>
              <div>
                <p className="font-semibold text-brand-navy text-sm">{f.title}</p>
                <p className="text-gray-500 text-xs mt-0.5">{f.text}</p>
              </div>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div className="mt-8">
          <h2 className="text-sm font-bold text-brand-navy uppercase tracking-wide mb-3">
            How it works
          </h2>
          <div className="space-y-3">
            {STEPS.map((s) => (
              <div key={s.n} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-brand-navy text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {s.n}
                </div>
                <div>
                  <p className="font-semibold text-brand-navy text-sm">{s.title}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-8 space-y-3">
          <Link
            to="/login"
            className="block w-full text-center bg-brand-gold text-brand-navy font-semibold rounded-lg py-3"
          >
            Organizer / Admin Login
          </Link>
          <p className="text-gray-400 text-xs text-center">
            Players: use the registration link shared by your organizer — no account needed.
          </p>
        </div>
      </div>

      <footer className="text-center text-gray-300 text-xs py-6 mt-auto">
        Player Registration Platform
      </footer>
    </div>
  )
}
