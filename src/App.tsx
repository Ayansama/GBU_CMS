import { useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import { router } from './routes'
import { useAuthStore } from './store/useAuthStore'

const queryClient = new QueryClient()

function SessionLoader({ children }: { children: React.ReactNode }) {
  const setUser = useAuthStore(s => s.setUser)
  const setHydrated = useAuthStore(s => s.setHydrated)
  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(async r => { const d = await r.json(); setUser(d.user) })
      .catch(() => setUser(null))
      .finally(() => setHydrated(true))
  }, [setUser, setHydrated])
  return <>{children}</>
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionLoader>
        <RouterProvider router={router} />
      </SessionLoader>
    </QueryClientProvider>
  )
}

export default App