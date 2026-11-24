import { create } from 'zustand'
import type { User } from '../types/domain'

export type Role = User['role'] | null

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  hydrated: boolean
  login: (user: User) => void
  logout: () => void
  setUser: (user: User | null) => void
  setHydrated: (v: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  hydrated: false,
  login: (user) => set({ user, isAuthenticated: true }),
  logout: () => { fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {}); set({ user: null, isAuthenticated: false }) },
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setHydrated: (v) => set({ hydrated: v }),
}))