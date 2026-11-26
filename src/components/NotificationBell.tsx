import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'

interface Notification {
  id: string
  title: string
  message: string
  read: boolean
  createdAt: string
  complaintId?: string | null
}

export function NotificationBell() {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: () => api('/api/notifications'),
    refetchInterval: 30000,
  })
  const unread = notifications.filter(n => !n.read).length
  const markOne = useMutation({
    mutationFn: (id: string) => api(`/api/notifications/${id}/read`, { method: 'PATCH' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })
  const markAll = useMutation({
    mutationFn: () => api('/api/notifications/read-all', { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const linkFor = (n: Notification) => (n.complaintId ? `/dashboard/complaints/${n.complaintId}` : undefined)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        aria-label="View notifications"
        className="relative w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 flex items-center justify-center transition-colors"
      >
        <Bell className="w-4 h-4 text-slate-600" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-11 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900">Notifications</span>
            <button onClick={() => markAll.mutate()} className="text-xs text-[#0F0F0F] font-medium hover:underline">
              Mark all read
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 && (
              <div className="px-4 py-6 text-sm text-slate-500 text-center">No notifications.</div>
            )}
            {notifications.map(n => (
              <div key={n.id} className={`px-4 py-3 ${n.read ? '' : 'bg-slate-100'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                  {!n.read && (
                    <button onClick={() => markOne.mutate(n.id)} className="text-[10px] text-[#0F0F0F] shrink-0">
                      Mark read
                    </button>
                  )}
                </div>
                {linkFor(n) && (
                  <Link to={linkFor(n)!} onClick={() => setOpen(false)} className="text-[10px] text-[#0F0F0F] font-medium mt-1 inline-block">
                    View complaint
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}