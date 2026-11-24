export function SlaBadge({ slaTargetAt, status }: { slaTargetAt?: string | null; status: string }) {
  if (!slaTargetAt) return null
  if (status === 'CLOSED' || status === 'INVALID') return null
  const target = new Date(slaTargetAt).getTime()
  const now = Date.now()
  const diffMs = target - now
  const hours = Math.round(Math.abs(diffMs) / (60 * 60 * 1000))
  if (diffMs >= 0) {
    return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border bg-emerald-50 text-emerald-700 border-emerald-200">Due in {hours}h</span>
  }
  return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border bg-red-50 text-red-700 border-red-200">Overdue {hours}h</span>
}