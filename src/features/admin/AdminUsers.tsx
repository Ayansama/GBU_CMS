import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'

const ROLES = ['USER', 'OFFICER', 'TECHNICIAN', 'ADMIN'] as const
const GROUPS = ['STUDENT', 'STAFF', 'FACULTY'] as const

export function AdminUsers() {
  const qc = useQueryClient()
  const { data: users = [] } = useQuery({ queryKey: ['users'], queryFn: () => api('/api/users') })
  const { data: departments = [] } = useQuery({ queryKey: ['departments'], queryFn: () => api('/api/departments') })

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER', userGroup: '', departmentId: '', active: true })
  const [editing, setEditing] = useState<string | null>(null)

  const createMut = useMutation({
    mutationFn: (data: any) => api('/api/users', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); reset() },
  })
  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api(`/api/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); reset() },
  })
  const deleteMut = useMutation({
    mutationFn: (id: string) => api(`/api/users/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  })

  const reset = () => { setForm({ name: '', email: '', password: '', role: 'USER', userGroup: '', departmentId: '', active: true }); setEditing(null) }

  const submit = () => {
    const payload: any = { name: form.name, email: form.email, role: form.role, active: form.active }
    if (form.userGroup) payload.userGroup = form.userGroup
    if (form.departmentId) payload.departmentId = form.departmentId
    if (editing) {
      if (form.password) payload.password = form.password
      updateMut.mutate({ id: editing, data: payload })
    } else {
      payload.password = form.password || 'changeme'
      createMut.mutate(payload)
    }
  }

  const startEdit = (u: any) => {
    setEditing(u.id)
    setForm({ name: u.name, email: u.email, password: '', role: u.role, userGroup: u.userGroup ?? '', departmentId: u.departmentId ?? '', active: u.active })
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="text-sm font-semibold text-indigo-700">Administration</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-950">Users</h2>
        <p className="mt-2 text-sm text-slate-600">Create, edit, and deactivate accounts.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>{editing ? 'Edit user' : 'Create user'}</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input placeholder="Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <Input placeholder="Email / username" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            <Input placeholder={editing ? 'New password (optional)' : 'Password'} type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <select value={form.userGroup} onChange={e => setForm(f => ({ ...f, userGroup: e.target.value }))} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
              <option value="">User group (optional)</option>
              {GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            <select value={form.departmentId} onChange={e => setForm(f => ({ ...f, departmentId: e.target.value }))} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
              <option value="">Department (optional)</option>
              {(departments as any[]).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} />
            Active
          </label>
          <div className="flex gap-2">
            <Button onClick={submit} disabled={!form.name || !form.email}>{editing ? 'Save' : 'Create'}</Button>
            {editing && <Button variant="outline" onClick={reset}>Cancel</Button>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Accounts</CardTitle></CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-slate-500"><th className="py-2">Name</th><th>Email</th><th>Role</th><th>Group</th><th>Active</th><th></th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {(users as any[]).map(u => (
                <tr key={u.id}>
                  <td className="py-2 font-medium text-slate-800">{u.name}</td>
                  <td className="py-2 text-slate-600">{u.email}</td>
                  <td className="py-2">{u.role}</td>
                  <td className="py-2">{u.userGroup ?? '—'}</td>
                  <td className="py-2">{u.active ? 'Yes' : 'No'}</td>
                  <td className="py-2 flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => startEdit(u)}>Edit</Button>
                    <Button variant="outline" size="sm" onClick={() => deleteMut.mutate(u.id)}>Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}