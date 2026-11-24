import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table'
import { ClipboardList, AlertTriangle, Hammer, CheckCircle2, ArrowUpRight, Download, Filter } from 'lucide-react'
import { useState } from 'react'
import { api } from '../../api/client'

export function OfficerDashboard() {
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [reportMessage, setReportMessage] = useState('')
  const [assigning, setAssigning] = useState<Record<string, string>>({})

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => api('/api/complaints'),
  })
  const { data: technicians = [] } = useQuery({
    queryKey: ['technicians'],
    queryFn: () => api('/api/users').then((u: any[]) => u.filter(x => x.role === 'TECHNICIAN')),
  })

  const total = (complaints as any[]).length
  const unassigned = (complaints as any[]).filter((c: any) => c.status === 'REGISTERED').length
  const inProgress = (complaints as any[]).filter((c: any) => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED').length
  const resolved = (complaints as any[]).filter((c: any) => c.status === 'CLOSED').length

  const verifyMut = useMutation({
    mutationFn: (id: string) => api(`/api/complaints/${id}/verify`, { method: 'POST', body: JSON.stringify({}) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['complaints'] }),
  })
  const invalidateMut = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => api(`/api/complaints/${id}/invalidate`, { method: 'POST', body: JSON.stringify({ reason }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['complaints'] }),
  })
  const assignMut = useMutation({
    mutationFn: ({ id, technicianId }: { id: string; technicianId: string }) => api(`/api/complaints/${id}/assign`, { method: 'POST', body: JSON.stringify({ technicianId }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['complaints'] }),
  })
  const inspectMut = useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: 'APPROVE' | 'REJECT' }) => api(`/api/work-orders/${id}/inspect`, { method: 'POST', body: JSON.stringify({ decision }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['complaints'] }),
  })

  const exportReport = async () => {
    const res = await fetch('/api/reports/complaints.csv', { credentials: 'include' })
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'campus-requests.csv'
    anchor.click()
    URL.revokeObjectURL(url)
    setReportMessage('Request report downloaded.')
  }

  const filtered = (complaints as any[]).filter((c: any) => statusFilter === 'ALL' || c.status === statusFilter)

  return (
    <div className="space-y-8" style={{ fontFamily: "'Atkinson Hyperlegible', sans-serif" }}>
      <div className="relative bg-gradient-to-br from-slate-900 to-[#1E3A8A] text-white rounded-2xl overflow-hidden p-6 shadow-lg">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 70% 50%, #fff 0%, transparent 60%)' }} />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-blue-200 text-sm mb-1 font-semibold">Overview</p>
            <h2 className="text-2xl font-bold">Officer Command Center</h2>
            <p className="text-blue-200 text-sm mt-1 max-w-lg">Review new requests, verify, assign work orders to technicians, and inspect completed work.</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Button onClick={exportReport} variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 text-white shadow-sm flex items-center gap-2">
              <Download className="w-4 h-4" /> Export Report
            </Button>
          </div>
        </div>
      </div>
      {reportMessage && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">{reportMessage}</p>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', value: total || 0, icon: ClipboardList, iconBg: 'bg-blue-50', iconColor: 'text-blue-600', trend: 'All' },
          { label: 'Unassigned', value: unassigned, icon: AlertTriangle, iconBg: 'bg-red-50', iconColor: 'text-red-600', trend: 'Requires action' },
          { label: 'In Progress', value: inProgress, icon: Hammer, iconBg: 'bg-amber-50', iconColor: 'text-amber-600', trend: 'With technicians' },
          { label: 'Closed', value: resolved, icon: CheckCircle2, iconBg: 'bg-green-50', iconColor: 'text-green-600', trend: 'Verified repairs' },
        ].map(stat => (
          <Card key={stat.label} className="border border-slate-200 shadow-sm hover:shadow-md transition-shadow bg-white rounded-xl">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${stat.iconBg} flex items-center justify-center border border-slate-100`}>
                  <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-300" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900 mb-1">{stat.value}</div>
              <div className="text-xs font-semibold text-slate-700">{stat.label}</div>
              <div className="text-[11px] text-slate-400 mt-1">{stat.trend}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="shadow-sm border border-slate-200 rounded-xl overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4 flex flex-row flex-wrap items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base font-bold text-slate-900">Recent Complaints</CardTitle>
            <CardDescription className="text-xs text-slate-500 mt-1">Verify, assign, and inspect maintenance requests.</CardDescription>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-600"><Filter aria-hidden="true" className="h-4 w-4" /><span className="sr-only">Filter requests by status</span>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800">
              <option value="ALL">All statuses</option>
              <option value="REGISTERED">Registered</option>
              <option value="VERIFIED">Verified</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="AWAITING_INSPECTION">Awaiting inspection</option>
              <option value="CLOSED">Closed</option>
              <option value="INVALID">Invalid</option>
            </select>
          </label>
        </CardHeader>
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-center text-slate-500">Loading…</div>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50 border-b border-slate-100">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[100px] text-xs font-bold text-slate-500 uppercase tracking-wider h-10">ID</TableHead>
                  <TableHead className="text-xs font-bold text-slate-500 uppercase tracking-wider h-10">Category</TableHead>
                  <TableHead className="text-xs font-bold text-slate-500 uppercase tracking-wider h-10">Location</TableHead>
                  <TableHead className="text-xs font-bold text-slate-500 uppercase tracking-wider h-10">Status</TableHead>
                  <TableHead className="text-right text-xs font-bold text-slate-500 uppercase tracking-wider h-10">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((complaint: any) => (
                  <TableRow key={complaint.id} className="hover:bg-slate-50/80 transition-colors">
                    <TableCell className="font-mono text-xs text-slate-500">{complaint.complaintNo}</TableCell>
                    <TableCell>
                      <div className="font-semibold text-slate-900 text-sm">{complaint.category}</div>
                      <div className="text-xs text-slate-500 truncate max-w-[200px] mt-0.5" title={complaint.description}>{complaint.description}</div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{[complaint.building?.name, complaint.room?.name].filter(Boolean).join(' · ') || '—'}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border bg-slate-100 text-slate-600 border-slate-200">
                        {complaint.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2 flex-wrap">
                        {complaint.status === 'REGISTERED' && (
                          <>
                            <Button onClick={() => verifyMut.mutate(complaint.id)} size="sm" className="bg-[#1E40AF] hover:bg-[#1E3A8A] text-white shadow-sm font-semibold h-8 rounded-md px-3 text-xs">Verify</Button>
                            <Button onClick={() => { const reason = prompt('Reason for invalid/duplicate:'); if (reason) invalidateMut.mutate({ id: complaint.id, reason }) }} size="sm" variant="outline" className="h-8 rounded-md px-3 text-xs">Invalidate</Button>
                          </>
                        )}
                        {complaint.status === 'VERIFIED' && (
                          <div className="flex items-center gap-2">
                            <select value={assigning[complaint.id] || ''} onChange={e => setAssigning(a => ({ ...a, [complaint.id]: e.target.value }))} className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs">
                              <option value="">Technician…</option>
                              {(technicians as any[]).map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                            <Button onClick={() => assigning[complaint.id] && assignMut.mutate({ id: complaint.id, technicianId: assigning[complaint.id] })} size="sm" className="bg-[#1E40AF] hover:bg-[#1E3A8A] text-white shadow-sm font-semibold h-8 rounded-md px-3 text-xs">Assign</Button>
                          </div>
                        )}
                        {complaint.status === 'AWAITING_INSPECTION' && complaint.workOrder?.id && (
                          <>
                            <Button onClick={() => inspectMut.mutate({ id: complaint.workOrder.id, decision: 'APPROVE' })} size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm font-semibold h-8 rounded-md px-3 text-xs">Approve</Button>
                            <Button onClick={() => { prompt('Rejection notes:'); inspectMut.mutate({ id: complaint.workOrder.id, decision: 'REJECT' }) }} size="sm" variant="outline" className="h-8 rounded-md px-3 text-xs">Reject</Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {(complaints as any[]).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-slate-500 py-8">No complaints.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </Card>
    </div>
  )
}