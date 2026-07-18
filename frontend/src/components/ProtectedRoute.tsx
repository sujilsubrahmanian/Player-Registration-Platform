import { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { UserRole } from '../types'

interface Props {
  children: ReactNode
  allow?: UserRole[] // if omitted, any logged-in organizer/admin can access
}

export default function ProtectedRoute({ children, allow }: Props) {
  const { session, profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-brand-slate bg-brand-paper">
        Loading…
      </div>
    )
  }

  if (!session) return <Navigate to="/login" replace />

  if (allow && profile && !allow.includes(profile.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
