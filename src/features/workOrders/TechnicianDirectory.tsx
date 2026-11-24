import { useQuery } from '@tanstack/react-query'

import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'

export function TechnicianDirectory() {
  const { data: techs = [] } = useQuery({ queryKey: ['technician-directory'], queryFn: async () => { const r = await fetch('/api/users/technicians', { credentials: 'include' }); return r.json() } })


  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-sm font-semibold text-indigo-700">Management</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-950">Technicians</h2>
        <p className="mt-2 text-sm text-slate-600">Directory and current workload.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(techs as any[]).map(t => (
          <Card key={t.id}>
            <CardHeader><CardTitle className="text-base">{t.name}</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="text-slate-600">{t.email}</p>
              <p>Active work orders: <span className="font-semibold">{t.activeWorkOrders}</span></p>
              <p>Completed: <span className="font-semibold">{t.completedWorkOrders}</span></p>
              <p>Status: <span className={`font-semibold ${t.active ? 'text-emerald-700' : 'text-slate-500'}`}>{t.active ? 'Active' : 'Inactive'}</span></p>
            </CardContent>
          </Card>
        ))}
      </div>
      {(techs as any[]).length === 0 && <p className="text-slate-500">No technicians.</p>}
    </div>
  )
}