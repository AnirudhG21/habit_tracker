import { useQuery } from '@tanstack/react-query'
import { Navigate } from 'react-router-dom'
import { me } from '../api/auth'

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('dailyhq.token')

  const { isLoading, isError } = useQuery({
    queryKey: ['me'],
    queryFn: me,
    enabled: !!token,
    retry: false,
  })

  if (!token) return <Navigate to="/auth" replace />
  if (isLoading) return <div className="container main muted">Loading…</div>
  if (isError) return <Navigate to="/auth" replace />

  return <>{children}</>
}

