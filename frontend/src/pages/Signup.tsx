import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import CricketBallIcon from '../components/CricketBallIcon'

export default function Signup() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
          role: 'organizer', // Admins are promoted manually in the database, not via signup
        },
      },
    })

    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    setDone(true)
  }

  if (done) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center px-6 bg-stadium-gradient text-center">
        <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-6 max-w-sm w-full ring-1 ring-white/20">
          <CricketBallIcon className="w-12 h-12 mx-auto mb-3" />
          <h1 className="text-lg font-bold text-brand-navy mb-2">Check your email</h1>
          <p className="text-sm text-gray-600 mb-4">
            We sent a confirmation link to <b>{email}</b>. Confirm it, then log in.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="w-full bg-gradient-to-r from-brand-blue to-brand-sky text-white font-semibold rounded-lg py-2.5 shadow-lg shadow-brand-blue/30"
          >
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col justify-center px-6 py-10 bg-stadium-gradient relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-brand-sky/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-brand-yellow/10 blur-3xl" />

      <div className="w-full max-w-sm mx-auto relative">
        <div className="flex flex-col items-center mb-6">
          <CricketBallIcon className="w-14 h-14 drop-shadow-lg mb-3" />
          <h1 className="text-white text-xl font-bold tracking-tight">Create Organizer Account</h1>
          <p className="text-white/60 text-sm mt-1">Set up your team &amp; tournament</p>
        </div>

        <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-6 ring-1 ring-white/20">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-sky focus:border-transparent transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-sky focus:border-transparent transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Phone</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-sky focus:border-transparent transition"
                placeholder="+91 9XXXXXXXXX"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-sky focus:border-transparent transition"
              />
            </div>

            {error && (
              <p className="text-red-600 text-sm bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-brand-blue to-brand-sky text-white font-semibold rounded-lg py-2.5 shadow-lg shadow-brand-blue/30 hover:shadow-brand-blue/50 transition disabled:opacity-60"
            >
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="text-sm text-gray-500 mt-6 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-blue font-semibold">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
