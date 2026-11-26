import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'

const CAMPUS_REGIONS = ['Hostels', 'Faculty Blocks', 'Academic Buildings', 'Administrative Buildings', 'Library', 'Sports Complex and Sports Grounds', 'Auditorium', 'Guest House', 'Residential Areas', 'VC/Faculty Residences', 'Roads and Campus Infrastructure', 'Gardens and Green Areas', 'Cafeteria/Mess Areas', 'Shopping/Commercial Areas', 'Other University Facilities']

const BUILDING_CATEGORIES = ['Academic Buildings', "Boys' Hostels", "Girls' Hostels", 'Research Scholar Accommodation', 'Faculty & Staff Housing', 'Administration & Central Landmarks', 'Sports, Utilities & Campus Amenities']

type Tab = 'departments' | 'buildings' | 'rooms'

export function AdminMasterData() {
  const qc = useQueryClient()
  const [tab, setTab] = useState<Tab>('departments')
  const [name, setName] = useState('')
  const [deptId, setDeptId] = useState('')
  const [buildingId, setBuildingId] = useState('')
  const [category, setCategory] = useState('')
  const [region, setRegion] = useState('')

  const { data: departments = [] } = useQuery({ queryKey: ['departments'], queryFn: () => api('/api/departments') })
  const { data: buildings = [] } = useQuery({ queryKey: ['buildings'], queryFn: () => api('/api/buildings') })
  const { data: rooms = [] } = useQuery({ queryKey: ['rooms', buildingId], queryFn: () => api(`/api/rooms${buildingId ? `?buildingId=${buildingId}` : ''}`) })

  const createDept = useMutation({
    mutationFn: (n: string) => api('/api/departments', { method: 'POST', body: JSON.stringify({ name: n }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['departments'] }); setName('') },
  })
  const deleteDept = useMutation({
    mutationFn: (id: string) => api(`/api/departments/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['departments'] }),
  })
  const createBuilding = useMutation({
    mutationFn: () => api('/api/buildings', { method: 'POST', body: JSON.stringify({ name, category: category || null, region: region || null, departmentId: deptId || null }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['buildings'] }); setName(''); setCategory(''); setRegion('') },
  })
  const deleteBuilding = useMutation({
    mutationFn: (id: string) => api(`/api/buildings/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['buildings'] }),
  })
  const createRoom = useMutation({
    mutationFn: () => api('/api/rooms', { method: 'POST', body: JSON.stringify({ name, buildingId }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['rooms'] }); setName('') },
  })
  const deleteRoom = useMutation({
    mutationFn: (id: string) => api(`/api/rooms/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rooms'] }),
  })

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-sm font-semibold text-indigo-700">Administration</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-950">Master data</h2>
        <p className="mt-2 text-sm text-slate-600">Manage departments, buildings, and rooms.</p>
      </div>
      <div className="flex gap-2">
        {(['departments', 'buildings', 'rooms'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-semibold ${tab === t ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700'}`}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'departments' && (
        <Card>
          <CardHeader><CardTitle>Departments</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="New department name" />
              <Button onClick={() => name.trim() && createDept.mutate(name.trim())} disabled={!name.trim()}>Add</Button>
            </div>
            <ul className="divide-y divide-slate-100">
              {(departments as any[]).map(d => (
                <li key={d.id} className="flex items-center justify-between py-2">
                  <span className="text-sm font-medium text-slate-800">{d.name}</span>
                  <Button variant="outline" size="sm" onClick={() => deleteDept.mutate(d.id)}>Delete</Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {tab === 'buildings' && (
        <Card>
          <CardHeader><CardTitle>Buildings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="Building name" />
              <select value={deptId} onChange={e => setDeptId(e.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
                <option value="">Department (optional)</option>
                {(departments as any[]).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <select value={category} onChange={e => setCategory(e.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
                <option value="">Category (optional)</option>
                {BUILDING_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={region} onChange={e => setRegion(e.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
                <option value="">Region (optional)</option>
                {CAMPUS_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <Button onClick={() => name.trim() && createBuilding.mutate()} disabled={!name.trim()}>Add</Button>
            </div>
            <ul className="divide-y divide-slate-100">
              {(buildings as any[]).map(b => (
                <li key={b.id} className="flex items-center justify-between py-2">
                  <div>
                    <span className="text-sm font-medium text-slate-800">{b.name}</span>
                    {b.category && <span className="ml-2 text-xs text-slate-400">{b.category}</span>}
                    {b.region && <span className="ml-2 text-xs text-slate-400">· {b.region}</span>}
                  </div>
                  <Button variant="outline" size="sm" onClick={() => deleteBuilding.mutate(b.id)}>Delete</Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {tab === 'rooms' && (
        <Card>
          <CardHeader><CardTitle>Rooms</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="Room name" />
              <select value={buildingId} onChange={e => setBuildingId(e.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
                <option value="">Building</option>
                {(buildings as any[]).map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <Button onClick={() => name.trim() && buildingId && createRoom.mutate()} disabled={!name.trim() || !buildingId}>Add</Button>
            </div>
            <ul className="divide-y divide-slate-100">
              {(rooms as any[]).map(r => (
                <li key={r.id} className="flex items-center justify-between py-2">
                  <span className="text-sm font-medium text-slate-800">{r.name}</span>
                  <Button variant="outline" size="sm" onClick={() => deleteRoom.mutate(r.id)}>Delete</Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}