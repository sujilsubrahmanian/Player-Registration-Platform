import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import BrandMark from '../components/BrandMark'

export default function Signup() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { data, error } = await supabase.auth.signUp({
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

    // If email confirmation is OFF in Supabase, signUp() returns an active
    // session immediately — go straight to the dashboard instead of showing
    // a "check your email" screen for an email that will never be needed.
    if (data.session) {
      navigate('/dashboard')
      return
    }
    setDone(true)
  }

  if (done) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <div className="bg-brand-gradient px-6 pt-10 pb-8 text-center">
          <BrandMark size={52} />
        </div>
        <div className="flex-1 flex items-start justify-center px-6 -mt-6">
          <div className="max-w-sm w-full bg-white rounded-2xl shadow-xl border border-gray-100 p-6 text-center">
            <h1 className="text-lg font-bold text-brand-navy mb-2">Check your email</h1>
            <p className="text-sm text-gray-600 mb-4">
              We sent a confirmation link to <b>{email}</b>. Confirm it, then log in.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-brand-gold text-brand-navy font-semibold rounded-lg py-2.5"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="bg-brand-gradient px-6 pt-10 pb-8 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(115deg, #ffffff 0px, #ffffff 2px, transparent 2px, transparent 26px)',
          }}
        />
        <Link to="/" className="inline-block relative">
          <BrandMark size={52} />
        </Link>
        <h1 className="text-white text-lg font-bold mt-3 relative">Create Organizer Account</h1>
        <p className="text-white/60 text-sm mt-1 relative">Set up your team &amp; tournament</p>
      </div>

      <div className="flex-1 flex items-start justify-center px-6 -mt-6 pb-10">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Phone</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal"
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
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-royal"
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
              className="w-full bg-brand-gold text-brand-navy font-semibold rounded-lg py-2.5 disabled:opacity-60 active:bg-brand-goldDark transition"
            >
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="text-sm text-gray-500 mt-6 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-royal font-semibold">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
