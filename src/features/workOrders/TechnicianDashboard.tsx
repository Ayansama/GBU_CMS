import { useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2, Clock3, MapPin, Play, Wrench } from 'lucide-react'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { api } from '../../api/client'

const statusText: Record<string, string> = { ASSIGNED: 'Assigned', IN_PROGRESS: 'In progress', COMPLETED: 'Completed', APPROVED: 'Approved', REJECTED: 'Rejected' }
const statusStyle: Record<string, string> = {
  ASSIGNED: 'border-blue-200 bg-blue-50 text-blue-800',
  IN_PROGRESS: 'border-amber-200 bg-amber-50 text-amber-800',
  COMPLETED: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  REJECTED: 'border-red-200 bg-red-50 text-red-800',
}

export function TechnicianDashboard() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState<'ALL' | string>('ALL')
  const [notice, setNotice] = useState('')
  const { data: raw = [], isLoading } = useQuery({ queryKey: ['work-orders'], queryFn: () => api('/api/work-orders') })
  const tasks = (raw as any[]).map(w => ({
    id: w.id,
    woNo: w.id.slice(0, 8),
    complaintNo: w.complaint?.complaintNo,
    title: w.complaint?.description?.slice(0, 60) || 'Work order',
    location: [w.complaint?.building?.name, w.complaint?.room?.name].filter(Boolean).join(' · ') || '—',
    category: w.complaint?.category || '—',
    priority: w.complaint?.priority === 'HIGH' ? 'Urgent' : 'Standard',
    due: w.complaint?.slaTargetAt ? new Date(w.complaint.slaTargetAt).toLocaleString() : '—',
    status: w.status,
  }))

  const advanceMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api(`/api/work-orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: (_d, v) => {
      qc.invalidateQueries({ queryKey: ['work-orders'] })
      setNotice(`${v.id.slice(0, 8)} marked ${v.status.toLowerCase().replace('_', ' ')}.`)
    },
  })

  const visibleTasks = useMemo(() => filter === 'ALL' ? tasks : tasks.filter(t => t.status === filter), [filter, tasks])
  const activeCount = tasks.filter(t => t.status !== 'COMPLETED' && t.status !== 'APPROVED').length
  const completedCount = tasks.filter(t => t.status === 'COMPLETED' || t.status === 'APPROVED').length
  const urgentCount = tasks.filter(t => t.priority === 'Urgent' && t.status !== 'COMPLETED' && t.status !== 'APPROVED').length

  const advanceTask = (task: any) => {
    const nextStatus = task.status === 'ASSIGNED' ? 'IN_PROGRESS' : 'COMPLETED'
    advanceMut.mutate({ id: task.id, status: nextStatus })
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-slate-900 p-6 text-white md:p-8">
        <div aria-hidden="true" className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl"><p className="mb-2 text-sm font-semibold text-amber-300">Field operations</p><h2 className="text-2xl font-bold tracking-tight md:text-3xl">Your work, in one place.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">Review assignments, update repair progress, and keep your campus visits on schedule.</p></div>
        </div>
      </section>

      <section aria-label="Task summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Open assignments', value: activeCount, detail: 'Ready for your attention', icon: Wrench, color: 'text-blue-700', tile: 'bg-blue-50' },
          { label: 'In progress', value: tasks.filter(t => t.status === 'IN_PROGRESS').length, detail: 'Work underway', icon: Clock3, color: 'text-amber-700', tile: 'bg-amber-50' },
          { label: 'Completed', value: completedCount, detail: 'Closed work orders', icon: CheckCircle2, color: 'text-emerald-700', tile: 'bg-emerald-50' },
          { label: 'Urgent', value: urgentCount, detail: 'Prioritize these jobs', icon: AlertTriangle, color: 'text-rose-700', tile: 'bg-rose-50' },
        ].map(stat => <Card key={stat.label} className="border-slate-200 shadow-sm"><CardContent className="flex items-center gap-4 p-5"><div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.tile} ${stat.color}`}><stat.icon aria-hidden="true" className="h-5 w-5" /></div><div className="min-w-0"><div className="text-2xl font-bold tabular-nums text-slate-950">{stat.value}</div><div className="text-sm font-semibold text-slate-800">{stat.label}</div><div className="text-xs text-slate-500">{stat.detail}</div></div></CardContent></Card>)}
      </section>

      <section id="tasks" className="scroll-mt-24">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="gap-4 border-b border-slate-100 sm:flex-row sm:items-center sm:justify-between">
            <div><CardTitle className="text-lg font-bold">Assigned work orders</CardTitle><CardDescription>Update a job as you move it from assignment to completion.</CardDescription></div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-600">Show <select value={filter} onChange={event => setFilter(event.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-slate-800"><option value="ALL">All tasks</option><option value="ASSIGNED">Assigned</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Completed</option></select></label>
          </CardHeader>
          <CardContent className="space-y-3 p-4 md:p-5">
            {notice && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">{notice}</p>}
            {isLoading && <p className="text-sm text-slate-500">Loading…</p>}
            {visibleTasks.length === 0 && !isLoading ? <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center"><p className="font-semibold text-slate-800">No tasks in this view</p><p className="mt-1 text-sm text-slate-500">Choose another status to see your work orders.</p></div> : visibleTasks.map(task => (
              <article key={task.id} className="grid gap-4 rounded-xl border border-slate-200 p-4 transition-colors hover:border-slate-300 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-500">{task.complaintNo || task.id.slice(0, 8)}</span>
                    <Badge className={`${statusStyle[task.status] ?? ''} border`}>{statusText[task.status] ?? task.status}</Badge>
                    {task.priority === 'Urgent' && <Badge className="border border-rose-200 bg-rose-50 text-rose-800">Urgent</Badge>}
                  </div>
                  <h3 className="mt-2 font-semibold text-slate-900">{task.title}</h3>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5"><MapPin aria-hidden="true" className="h-4 w-4 text-slate-400" />{task.location}</span>
                    <span>{task.category}</span>
                    <span>Due {task.due}</span>
                  </div>
                </div>
                <Button disabled={task.status === 'COMPLETED' || task.status === 'APPROVED'} onClick={() => advanceTask(task)} className="min-h-11 w-full gap-2 bg-slate-900 text-white hover:bg-slate-700 md:w-auto">
                  {task.status === 'ASSIGNED' ? <><Play aria-hidden="true" className="h-4 w-4" />Start task</> : task.status === 'IN_PROGRESS' ? <><CheckCircle2 aria-hidden="true" className="h-4 w-4" />Complete task</> : 'Completed'}
                </Button>
              </article>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}