import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CheckCircle2, XCircle, Play, Wrench, Star, Clock, MapPin } from 'lucide-react'
import { api } from '../../api/client'
import { useAuthStore } from '../../store/useAuthStore'
import { SlaBadge } from '../../components/SlaBadge'
import { Button } from '../../components/ui/button'
import { Textarea } from '../../components/ui/textarea'

const STATUS_COLOR: Record<string, string> = {
  REGISTERED: 'bg-red-50 text-red-700 border-red-200',
  VERIFIED: 'bg-blue-50 text-blue-700 border-blue-200',
  ASSIGNED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  IN_PROGRESS: 'bg-amber-50 text-amber-700 border-amber-200',
  AWAITING_INSPECTION: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  CLOSED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  INVALID: 'bg-slate-100 text-slate-600 border-slate-200',
  REOPENED: 'bg-orange-50 text-orange-700 border-orange-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
}

export function ComplaintDetail() {
  const { id } = useParams<{ id: string }>()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const [reason, setReason] = useState('')
  const [notes, setNotes] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [action, setAction] = useState<string | null>(null)

  const { data: c, isLoading } = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => api(`/api/complaints/${id}`),
    enabled: !!id,
  })
  const { data: technicians = [] } = useQuery({
    queryKey: ['technicians'],
    queryFn: () => api('/api/users').then((u: any[]) => u.filter(x => x.role === 'TECHNICIAN')),
    enabled: !!user && (user.role === 'OFFICER' || user.role === 'ADMIN'),
  })


  const verifyMut = useMutation({
    mutationFn: () => api(`/api/complaints/${id}/verify`, { method: 'POST', body: JSON.stringify({}) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['complaint', id] }); qc.invalidateQueries({ queryKey: ['complaints'] }) },
  })
  const invalidateMut = useMutation({
    mutationFn: (r: string) => api(`/api/complaints/${id}/invalidate`, { method: 'POST', body: JSON.stringify({ reason: r }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['complaint', id] }); qc.invalidateQueries({ queryKey: ['complaints'] }) },
  })
  const assignMut = useMutation({
    mutationFn: (technicianId: string) => api(`/api/complaints/${id}/assign`, { method: 'POST', body: JSON.stringify({ technicianId }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['complaint', id] }); qc.invalidateQueries({ queryKey: ['complaints'] }) },
  })
  const reopenMut = useMutation({
    mutationFn: (r: string) => api(`/api/complaints/${id}/reopen`, { method: 'POST', body: JSON.stringify({ reason: r }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['complaint', id] }); qc.invalidateQueries({ queryKey: ['complaints'] }) },
  })
  const feedbackMut = useMutation({
    mutationFn: () => api(`/api/complaints/${id}/feedback`, { method: 'POST', body: JSON.stringify({ rating, comment }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['complaint', id] }),
  })
  const advanceMut = useMutation({
    mutationFn: ({ woId, status, n }: { woId: string; status: string; n?: string }) =>
      api(`/api/work-orders/${woId}/status`, { method: 'PATCH', body: JSON.stringify({ status, notes: n }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['complaint', id] }); qc.invalidateQueries({ queryKey: ['work-orders'] }) },
  })
  const inspectMut = useMutation({
    mutationFn: ({ woId, decision, n }: { woId: string; decision: 'APPROVE' | 'REJECT'; n?: string }) =>
      api(`/api/work-orders/${woId}/inspect`, { method: 'POST', body: JSON.stringify({ decision, notes: n }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['complaint', id] }); qc.invalidateQueries({ queryKey: ['complaints'] }) },
  })
  const reassignMut = useMutation({
    mutationFn: ({ woId, technicianId }: { woId: string; technicianId: string }) =>
      api(`/api/work-orders/${woId}/assign`, { method: 'PATCH', body: JSON.stringify({ technicianId }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['complaint', id] }); qc.invalidateQueries({ queryKey: ['work-orders'] }) },
  })

  if (isLoading) return <div className="p-8 text-slate-500">Loading…</div>
  if (!c) return <div className="p-8 text-slate-500">Not found.</div>

  const role = user?.role
  const isOwner = user?.id === c.reporterId
  const wo = c.workOrder
  const canActOfficer = role === 'OFFICER' || role === 'ADMIN'
  const canActTech = role === 'TECHNICIAN' || role === 'ADMIN'
  const reopenOpen = c.status === 'CLOSED' && c.reopenUntil && new Date() <= new Date(c.reopenUntil)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs text-slate-400">{c.complaintNo}</span>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${STATUS_COLOR[c.status] ?? ''}`}>{c.status}</span>
              <SlaBadge slaTargetAt={c.slaTargetAt} status={c.status} />
            </div>
            <h1 className="text-xl font-bold text-slate-900">{c.subcategory || c.category} Issue</h1>
            <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
              <MapPin className="w-3.5 h-3.5" /> {[c.region, c.building?.name, c.room?.name, c.locationText].filter(Boolean).join(' · ') || '—'}
            </p>
          </div>
        </div>

        <div className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-lg p-3">{c.description}</div>

        {c.photoPath && (
          <a href={c.photoPath} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline">View attached photo</a>
        )}

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-slate-50 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-1">Department</div>
            <div className="font-semibold text-slate-800">{c.department?.name}</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-1">Priority</div>
            <div className="font-semibold text-slate-800">{c.priority}</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-1">Submitted</div>
            <div className="font-semibold text-slate-800">{new Date(c.createdAt).toLocaleString()}</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-1">SLA target</div>
            <div className="font-semibold text-slate-800">{c.slaTargetAt ? new Date(c.slaTargetAt).toLocaleString() : '—'}</div>
          </div>
          {wo?.technician && (
            <div className="bg-slate-50 rounded-lg p-3 col-span-2">
              <div className="text-xs text-slate-400 mb-1">Assigned technician</div>
              <div className="font-semibold text-slate-800">{wo.technician.name}</div>
            </div>
          )}
          {c.feedback && (
            <div className="bg-slate-50 rounded-lg p-3 col-span-2">
              <div className="text-xs text-slate-400 mb-1">Feedback</div>
              <div className="flex items-center gap-1 mb-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < c.feedback.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                ))}
              </div>
              <div className="text-sm text-slate-700">{c.feedback.comment}</div>
            </div>
          )}
        </div>

        {/* Officer actions */}
        {canActOfficer && c.status === 'REGISTERED' && (
          <div className="flex flex-wrap gap-2 pt-2">
            <Button onClick={() => verifyMut.mutate()} disabled={verifyMut.isPending}>Verify</Button>
            <Button variant="outline" onClick={() => { const r = prompt('Reason for invalid/duplicate:'); if (r) invalidateMut.mutate(r) }}>Invalidate</Button>
          </div>
        )}
        {canActOfficer && c.status === 'VERIFIED' && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <select value={action ?? ''} onChange={e => setAction(e.target.value)} className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm">
              <option value="">Technician…</option>
              {(technicians as any[]).map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <Button onClick={() => action && assignMut.mutate(action)} disabled={!action || assignMut.isPending}>Assign</Button>
          </div>
        )}
        {canActOfficer && c.status === 'AWAITING_INSPECTION' && wo?.id && (
          <div className="space-y-2 pt-2">
            <Textarea placeholder="Inspection notes (required when rejecting)" value={notes} onChange={e => setNotes(e.target.value)} className="min-h-[80px]" />
            <div className="flex gap-2">
              <Button onClick={() => inspectMut.mutate({ woId: wo.id, decision: 'APPROVE', n: notes })} disabled={inspectMut.isPending} className="bg-emerald-600 hover:bg-emerald-700">
                <CheckCircle2 className="w-4 h-4 mr-1" /> Approve & close
              </Button>
              <Button variant="outline" onClick={() => inspectMut.mutate({ woId: wo.id, decision: 'REJECT', n: notes })} disabled={inspectMut.isPending}>
                <XCircle className="w-4 h-4 mr-1" /> Reject
              </Button>
            </div>
          </div>
        )}
        {canActOfficer && wo?.id && c.status !== 'REGISTERED' && c.status !== 'VERIFIED' && (
          <div className="flex items-center gap-2 pt-2">
            <select value={action ?? ''} onChange={e => setAction(e.target.value)} className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm">
              <option value="">Reassign technician…</option>
              {(technicians as any[]).map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <Button variant="outline" onClick={() => action && reassignMut.mutate({ woId: wo.id, technicianId: action })} disabled={!action || reassignMut.isPending}>
              Reassign
            </Button>
          </div>
        )}

        {/* Technician actions */}
        {canActTech && wo?.id && wo.technicianId === user?.id && (c.status === 'ASSIGNED' || c.status === 'IN_PROGRESS' || c.status === 'REOPENED') && (
          <div className="space-y-2 pt-2">
            <Textarea placeholder="Work notes" value={notes} onChange={e => setNotes(e.target.value)} className="min-h-[80px]" />
            {c.status === 'ASSIGNED' || c.status === 'REOPENED' ? (
              <Button onClick={() => advanceMut.mutate({ woId: wo.id, status: 'IN_PROGRESS', n: notes })} disabled={advanceMut.isPending}>
                <Play className="w-4 h-4 mr-1" /> Start task
              </Button>
            ) : (
              <Button onClick={() => advanceMut.mutate({ woId: wo.id, status: 'COMPLETED', n: notes })} disabled={advanceMut.isPending}>
                <Wrench className="w-4 h-4 mr-1" /> Complete task
              </Button>
            )}
          </div>
        )}

        {/* User actions */}
        {isOwner && c.status === 'CLOSED' && !c.feedback && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-sm font-semibold text-slate-900">Rate this resolution</p>
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <button key={i} onClick={() => setRating(i + 1)}>
                  <Star className={`w-6 h-6 ${i < rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                </button>
              ))}
            </div>
            <Textarea placeholder="Your feedback" value={comment} onChange={e => setComment(e.target.value)} className="min-h-[80px]" />
            <Button onClick={() => feedbackMut.mutate()} disabled={!comment.trim() || feedbackMut.isPending}>Submit feedback</Button>
          </div>
        )}
        {isOwner && reopenOpen && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-sm text-slate-600">Reopen window closes {new Date(c.reopenUntil!).toLocaleString()}.</p>
            <Textarea placeholder="Why are you reopening?" value={reason} onChange={e => setReason(e.target.value)} className="min-h-[80px]" />
            <Button variant="outline" onClick={() => reason.trim() && reopenMut.mutate(reason)} disabled={!reason.trim() || reopenMut.isPending}>
              Reopen complaint
            </Button>
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2"><Clock className="w-4 h-4" /> Activity timeline</h2>
        <div className="space-y-3">
          {(c.auditLogs ?? []).map((log: any) => (
            <div key={log.id} className="flex items-start gap-3 text-sm">
              <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
              <div className="flex-1">
                <p className="font-medium text-slate-800">{log.action.replace(/_/g, ' ')}</p>
                <p className="text-xs text-slate-500">{log.user?.name ?? 'System'} · {new Date(log.createdAt).toLocaleString()}{log.detail ? ` · ${log.detail}` : ''}</p>
              </div>
            </div>
          ))}
          {(c.auditLogs ?? []).length === 0 && <p className="text-sm text-slate-500">No activity yet.</p>}
        </div>
      </div>
    </div>
  )
}