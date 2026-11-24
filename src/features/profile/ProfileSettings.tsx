import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { api } from '../../api/client'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'

export function ProfileSettings() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [msg, setMsg] = useState('')
  const mut = useMutation({
    mutationFn: () => api('/api/auth/change-password', { method: 'POST', body: JSON.stringify({ currentPassword: current, newPassword: next }) }),
    onSuccess: () => { setMsg('Password changed.'); setCurrent(''); setNext('') },
    onError: (e: any) => setMsg(e?.message || 'Failed'),
  })
  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <p className="text-sm font-semibold text-indigo-700">Account</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-950">Change password</h2>
      </div>
      <Card>
        <CardHeader><CardTitle>Security</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Input type="password" placeholder="Current password" value={current} onChange={e => setCurrent(e.target.value)} />
          <Input type="password" placeholder="New password (min 4)" value={next} onChange={e => setNext(e.target.value)} />
          <Button onClick={() => mut.mutate()} disabled={!current || next.length < 4 || mut.isPending}>Update password</Button>
          {msg && <p className="text-sm text-slate-600">{msg}</p>}
        </CardContent>
      </Card>
    </div>
  )
}