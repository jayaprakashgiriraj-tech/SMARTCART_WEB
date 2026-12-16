import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { DashboardSkeleton } from '../components'
import { useAuth } from '../hooks'

interface ProtectedRouteProps {
  children: ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation()
  const { isAuthenticated, isInitializing } = useAuth()

  if (isInitializing) {
    return <DashboardSkeleton />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return <>{children}</>
}
