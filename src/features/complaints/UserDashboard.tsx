import { Link } from 'react-router-dom'
import {
  Activity, Clock, CheckCircle, AlertCircle, PlusCircle,
  ChevronRight, MapPin, Tag, ArrowUpRight, Wrench, Zap, Leaf, BarChart2
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/client'

// ── Mock data ──────────────────────────────────────────────────────────────────
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Electrical: <Zap className="w-4 h-4" />,
  Plumbing: <Wrench className="w-4 h-4" />,
  Civil: <Activity className="w-4 h-4" />,
  Horticulture: <Leaf className="w-4 h-4" />,
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  REGISTERED: { label: 'Registered', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200', dot: 'bg-amber-400' },
  VERIFIED:   { label: 'Verified',   color: 'text-blue-700',  bg: 'bg-blue-50 border-blue-200',   dot: 'bg-blue-500'  },
  IN_PROGRESS:{ label: 'In Progress',color: 'text-purple-700',bg: 'bg-purple-50 border-purple-200',dot: 'bg-purple-500'},
  RESOLVED:   { label: 'Resolved',   color: 'text-green-700', bg: 'bg-green-50 border-green-200',  dot: 'bg-green-500' },
  ASSIGNED:   { label: 'Assigned',   color: 'text-indigo-700', bg: 'bg-indigo-50 border-indigo-200', dot: 'bg-indigo-500' },
  AWAITING_INSPECTION: { label: 'Awaiting Inspection', color: 'text-cyan-700', bg: 'bg-cyan-50 border-cyan-200', dot: 'bg-cyan-500' },
  CLOSED:     { label: 'Closed',     color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200', dot: 'bg-emerald-500' },
  INVALID:    { label: 'Invalid',    color: 'text-red-700', bg: 'bg-red-50 border-red-200', dot: 'bg-red-500' },
  REOPENED:   { label: 'Reopened',   color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200', dot: 'bg-orange-500' },
  REJECTED:   { label: 'Rejected',   color: 'text-red-700',   bg: 'bg-red-50 border-red-200',      dot: 'bg-red-500'   },
}

const PRIORITY_CONFIG: Record<string, { color: string; bg: string }> = {
  High:   { color: 'text-red-700',    bg: 'bg-red-50 border border-red-200' },
  Medium: { color: 'text-amber-700',  bg: 'bg-amber-50 border border-amber-200' },
  Low:    { color: 'text-slate-600',  bg: 'bg-slate-100 border border-slate-200' },
}


// ── StatusBadge ────────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.REGISTERED
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}

// ── UserDashboard ──────────────────────────────────────────────────────────────
function statusTimeline(status: string): string[] {
  const order = ['Registered', 'Verified', 'In Progress', 'Resolved']
  const map: Record<string, number> = { REGISTERED: 0, VERIFIED: 1, ASSIGNED: 1, IN_PROGRESS: 2, AWAITING_INSPECTION: 2, CLOSED: 3, REOPENED: 2, INVALID: 0 }
  const idx = map[status] ?? 0
  return order.slice(0, idx + 1)
}

export function UserDashboard() {
  const [filter, setFilter] = useState<string>('ALL')
  const navigate = useNavigate()

  const { data: raw = [] } = useQuery({ queryKey: ['complaints'], queryFn: () => api('/api/complaints') })
  const complaints = (raw as any[]).map(c => ({
    id: c.complaintNo,
    _id: c.id,
    category: c.category,
    location: [c.building?.name, c.room?.name, c.locationText].filter(Boolean).join(', ') || '—',
    description: c.description,
    status: c.status,
    priority: c.priority.charAt(0) + c.priority.slice(1).toLowerCase(),
    date: new Date(c.createdAt).toLocaleDateString(),
    assignedTo: c.workOrder?.technician?.name ?? null,
    timeline: statusTimeline(c.status),
  }))
  const active = complaints.filter(c => !['CLOSED', 'INVALID'].includes(c.status)).length
  const pending = complaints.filter(c => c.status === 'REGISTERED').length
  const resolved = complaints.filter(c => c.status === 'CLOSED').length
  const inProgress = complaints.filter(c => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED').length

  const filters = ['ALL', 'REGISTERED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'AWAITING_INSPECTION', 'CLOSED']
  const filtered = filter === 'ALL' ? complaints : complaints.filter(c => c.status === filter)

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-blue-900 p-6 text-white md:p-8">
        <div aria-hidden="true" className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-sm font-semibold text-blue-200">Student portal</p>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Your campus requests</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">Check progress, follow up on repairs, or report a new maintenance issue.</p>
          </div>
          <Link to="/dashboard/register" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-white px-4 text-sm font-semibold text-indigo-900 shadow-sm transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:self-auto">
            <PlusCircle aria-hidden="true" className="h-4 w-4" /> Report an issue
          </Link>
        </div>
      </section>

      <section aria-label="Request summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Active Complaints', value: active, icon: Activity, iconBg: 'bg-blue-100', iconColor: 'text-blue-600', trend: '+1 this week' },
          { label: 'Pending Review', value: pending, icon: Clock, iconBg: 'bg-amber-100', iconColor: 'text-amber-600', trend: 'Awaiting officer' },
          { label: 'In Progress', value: inProgress, icon: BarChart2, iconBg: 'bg-purple-100', iconColor: 'text-purple-600', trend: 'Being worked on' },
          { label: 'Resolved', value: resolved, icon: CheckCircle, iconBg: 'bg-green-100', iconColor: 'text-green-600', trend: 'All time' },
        ].map(stat => (
          <Card key={stat.label} className="border-slate-200 shadow-sm">
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconBg}`}>
                <stat.icon aria-hidden="true" className={`h-5 w-5 ${stat.iconColor}`} />
              </div>
              <div className="min-w-0"><div className="flex items-center gap-2"><span className="text-2xl font-bold tabular-nums text-slate-950">{stat.value}</span><ArrowUpRight aria-hidden="true" className="h-4 w-4 text-slate-400" /></div>
                <div className="text-sm font-semibold text-slate-800">{stat.label}</div>
                <div className="mt-0.5 text-xs text-slate-500">{stat.trend}</div></div>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="flex flex-col gap-4 border-b border-slate-100 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="text-lg font-bold">My requests</CardTitle>
            <CardDescription>Open a request to see its repair timeline and details.</CardDescription>
          </div>
          <div aria-label="Filter requests" className="flex flex-wrap gap-2">
            {filters.map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={`min-h-10 rounded-full border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 ${
                  filter === f ? 'border-indigo-800 bg-indigo-800 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {f === 'ALL' ? 'All' : STATUS_CONFIG[f]?.label ?? f}
                {f === 'ALL' && <span className={`ml-1.5 rounded-full px-1.5 py-0.5 text-xs ${filter === f ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-700'}`}>{complaints.length}</span>}
              </button>
            ))}
          </div>
        </CardHeader>

        <div className="divide-y divide-slate-50">
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <AlertCircle aria-hidden="true" className="mb-3 h-10 w-10 text-slate-300" />
              <p className="font-semibold text-slate-800">No requests in this view</p>
              <p className="mt-1 text-sm text-slate-500">Choose another status or submit a new request.</p>
            </div>
          )}
          {filtered.map(complaint => {
            const pCfg = PRIORITY_CONFIG[complaint.priority]
            return (
              <button
                type="button"
                key={complaint.id}
                onClick={() => navigate(`/dashboard/complaints/${complaint._id}`)}
                className="group flex min-h-20 w-full items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-700 md:px-6"
              >
                {/* Icon */}
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  {CATEGORY_ICONS[complaint.category] ?? <Wrench className="w-4 h-4" />}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono text-xs text-slate-400">{complaint.id}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${pCfg.bg} ${pCfg.color}`}>
                      {complaint.priority}
                    </span>
                  </div>
                  <div className="truncate text-sm font-semibold text-slate-900">
                    {complaint.category} — {complaint.description.slice(0, 55)}...
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" /> {complaint.location}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Tag aria-hidden="true" className="h-3.5 w-3.5" /> {complaint.date}
                    </span>
                  </div>
                </div>

                {/* Status + Arrow */}
                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={complaint.status} />
                  <ChevronRight aria-hidden="true" className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            )
          })}
        </div>

        {/* Footer */}
        {filtered.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 md:px-6">
            <Link to="/dashboard/history" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-indigo-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700">
              View request history <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        )}
      </Card>

    </div>
  )
}
