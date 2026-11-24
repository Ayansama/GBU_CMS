import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'
import type { Role } from '../types/domain'

export function RequireAuth({ children, roles }: { children: React.ReactNode; roles?: Role[] }) {
  const user = useAuthStore(s => s.user)
  const hydrated = useAuthStore(s => s.hydrated)
  if (!hydrated) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading session…</div>
  }
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) {
    const home: Record<string, string> = { USER: '/dashboard', OFFICER: '/officer', TECHNICIAN: '/technician', ADMIN: '/admin' }
    return <Navigate to={home[user.role] ?? '/'} replace />
  }
  return <>{children}</>
}