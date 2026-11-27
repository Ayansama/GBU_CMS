import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Textarea } from '../../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { CategorySelect } from '../../components/ui/category-select'
import { useLocation, useNavigate } from 'react-router-dom'
import { CheckCircle, AlertCircle, Tag, FileText } from 'lucide-react'
import { api } from '../../api/client'
import { CAMPUS_REGIONS } from '../../lib/campus'
import type { Building } from '../../types/domain'

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

interface MaintenanceDept { name: string; subcategories: string[] }

const MAINTENANCE_DEPARTMENTS: MaintenanceDept[] = [
  { name: 'Civil Maintenance', subcategories: ['Plumbing', 'Carpentry', 'Masonry', 'Painting', 'Flooring', 'Doors/windows', 'Furniture repair', 'Sanitary work', 'Roof/building repair', 'Drainage', 'General civil maintenance'] },
  { name: 'Electrical Maintenance', subcategories: ['Fans', 'Lights', 'Switches/sockets', 'Wiring', 'MCB/DB', 'Street lighting', 'Power supply', 'Generator-related maintenance', 'Electrical panels', 'Other electrical equipment'] },
  { name: 'Horticulture', subcategories: ['Tree maintenance', 'Plantation', 'Grass cutting', 'Garden maintenance', 'Irrigation', 'Pruning', 'Landscaping'] },
]

export function RegisterComplaint() {
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [ticketId, setTicketId] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [selectedPriority, setSelectedPriority] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')        // parent department
  const [subcategory, setSubcategory] = useState('') // specific issue
  const [region, setRegion] = useState('')
  const [buildingId, setBuildingId] = useState('')
  const [locationText, setLocationText] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const dashboardPath = location.pathname.startsWith('/staff') ? '/staff' : '/dashboard'

  const { data: buildings = [], isFetching: buildingsFetching } = useQuery<Building[]>({
    queryKey: ['buildings', region],
    queryFn: () => api<Building[]>(`/api/buildings?region=${encodeURIComponent(region)}`),
    enabled: !!region,
    staleTime: 60_000,
  })

  const handleSelectCategory = (deptName: string, sub: string) => {
    setCategory(deptName)
    setSubcategory(sub)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!category || !subcategory || !selectedPriority || !description || !region || !buildingId) {
      setError('Please complete all required fields.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const form = new FormData()
      form.append('category', category)
      form.append('subcategory', subcategory)
      form.append('priority', selectedPriority.toUpperCase())
      form.append('description', description)
      form.append('region', region)
      if (buildingId) form.append('buildingId', buildingId)
      if (locationText) form.append('locationText', locationText)
      const res = await (await fetch('/api/complaints', { method: 'POST', credentials: 'include', body: form })).json()
      if (res?.complaintNo) setTicketId(res.complaintNo)
      else if (res?.id) setTicketId(res.id)
      else setTicketId('C-NEW')
      setSubmitted(true)
    } catch (err: any) {
      setError(err?.message || 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  // Success screen
  if (submitted) {
    return (
      <div className="max-w-md mx-auto mt-12 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Complaint Registered!</h2>
        <p className="text-slate-500 mb-6">Your complaint has been logged successfully. You'll receive updates as the status changes.</p>
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-8">
          <div className="text-xs text-slate-500 mb-1">Your Ticket ID</div>
          <div className="text-2xl font-mono font-bold text-primary">{ticketId}</div>
          <div className="text-xs text-slate-400 mt-1">Keep this for tracking</div>
        </div>
        <div className="flex flex-col gap-3">
          <Button onClick={() => navigate(dashboardPath)} className="w-full">Back to Dashboard</Button>
          <Button variant="outline" onClick={() => { setSubmitted(false); setSelectedPriority(''); setDescription(''); setCategory(''); setSubcategory(''); setRegion(''); setBuildingId(''); setLocationText('') }} className="w-full">
            Submit Another
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="border border-slate-200 shadow-sm rounded-2xl overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-100 px-6 py-5 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center">
              <FileText className="w-4 h-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-slate-900">Register a Complaint</CardTitle>
              <CardDescription className="text-xs mt-0.5">Fill out the form to log a campus maintenance request.</CardDescription>
            </div>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="p-6 space-y-6">

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Issue Details</h3>
                {/* Complaint Category (department + subcategory) */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-slate-400" /> Complaint Category *
                  </Label>
                  <CategorySelect
                    groups={MAINTENANCE_DEPARTMENTS}
                    value={category && subcategory ? { category, subcategory } : null}
                    onChange={handleSelectCategory}
                    placeholder="Select category"
                  />
                  {category && subcategory && (
                    <p className="text-xs text-slate-500">Selected: <span className="font-semibold text-slate-700">{category} — {subcategory}</span></p>
                  )}
                </div>

                {/* Priority Level */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-slate-400" /> Priority Level *
                  </Label>
                  <Select value={selectedPriority} onValueChange={(v) => setSelectedPriority(v ?? '')} required>
                    <SelectTrigger aria-label="Priority level"><SelectValue>{(v: string) => v ? (PRIORITY_OPTIONS.find(p=>p.value===v)?.label || v) : "Select priority"}</SelectValue></SelectTrigger>
                    <SelectContent>
                      {PRIORITY_OPTIONS.map(p => (
                        <SelectItem key={p.value} value={p.value} label={p.label}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Description *</Label>
                  <Textarea
                    placeholder="Describe the issue in detail. Include what's wrong, when it started, and how it affects you..."
                    className="min-h-[110px] text-sm resize-none"
                    required
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                  />
                  <p className="text-xs text-slate-400">The more detail you provide, the faster we can resolve it.</p>
                </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Location Details</h3>
                {/* Campus Region */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Campus Region *</Label>
                  <Select value={region} onValueChange={(v) => { setRegion(v ?? ''); setBuildingId('') }} required>
                    <SelectTrigger aria-label="Campus region"><SelectValue>{(v: string) => v || "Select campus region"}</SelectValue></SelectTrigger>
                    <SelectContent>
                      {CAMPUS_REGIONS.map(r => <SelectItem key={r} value={r} label={r}>{r}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                {/* Building (dependent on Campus Region) */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Building *</Label>
                  <Select
                    value={buildingId}
                    onValueChange={(v) => setBuildingId(v ?? '')}
                    disabled={!region || buildingsFetching || buildings.length === 0}
                  >
                    <SelectTrigger aria-label="Building">
                      <SelectValue>
                        {(v: string) =>
                          v
                            ? buildings.find((b) => b.id === v)?.name || 'Selected building'
                            : !region
                              ? 'Select a campus region first'
                              : buildingsFetching
                                ? 'Loading buildings…'
                                : 'Select building'}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {buildings.map((b) => (
                        <SelectItem key={b.id} value={b.id} label={b.name}>{b.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {region && buildingsFetching && (
                    <p className="text-xs text-slate-500">Loading buildings…</p>
                  )}
                  {region && !buildingsFetching && buildings.length === 0 && (
                    <p className="text-xs text-slate-500">No buildings currently available in this region.</p>
                  )}
                </div>

                {/* Specific Location */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Specific Location / Room No.</Label>
                  <Input placeholder="e.g. Room 204, 2nd Floor" className="h-11" value={locationText} onChange={e => setLocationText(e.target.value)} />
                </div>

            </div>
          </CardContent>

          {error && <div className="px-6 pb-2 text-sm text-red-600">{error}</div>}
          {/* Footer Buttons */}
          <div className="px-6 pb-6 flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(dashboardPath)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="min-w-[140px]">
              {submitting ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                    <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="opacity-75" />
                  </svg>
                  Submitting...
                </span>
              ) : 'Submit Complaint'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}