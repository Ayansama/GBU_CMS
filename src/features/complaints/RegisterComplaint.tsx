import { useState, useRef, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Textarea } from '../../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { useLocation, useNavigate } from 'react-router-dom'
import { CheckCircle, Upload, AlertCircle, Tag, FileText, ChevronRight } from 'lucide-react'
import { api } from '../../api/client'

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low', desc: 'Can wait a few days' },
  { value: 'medium', label: 'Medium', desc: 'Should be fixed soon' },
  { value: 'high', label: 'High', desc: 'Urgent, affects daily use' },
]

const CAMPUS_REGIONS = [
  'Hostels',
  'Faculty Blocks',
  'Academic Buildings',
  'Administrative Buildings',
  'Library',
  'Sports Complex and Sports Grounds',
  'Auditorium',
  'Guest House',
  'Residential Areas',
  'VC/Faculty Residences',
  'Roads and Campus Infrastructure',
  'Gardens and Green Areas',
  'Cafeteria/Mess Areas',
  'Shopping/Commercial Areas',
  'Other University Facilities',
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
  const [roomId, setRoomId] = useState('')
  const [locationText, setLocationText] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [step, setStep] = useState(1)

  // category dropdown state
  const [catOpen, setCatOpen] = useState(false)
  const [hoveredDept, setHoveredDept] = useState<string | null>(null)
  const [expandedDept, setExpandedDept] = useState<string | null>(null)
  const catRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!catOpen) return
    const onClick = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) {
        setCatOpen(false)
        setHoveredDept(null)
        setExpandedDept(null)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCatOpen(false)
        setHoveredDept(null)
        setExpandedDept(null)
      }
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [catOpen])

  const navigate = useNavigate()
  const location = useLocation()
  const dashboardPath = location.pathname.startsWith('/staff') ? '/staff' : '/dashboard'

  const { data: buildings = [], isFetching: buildingsFetching } = useQuery({
    queryKey: ['buildings', region],
    queryFn: () => api(`/api/buildings?region=${encodeURIComponent(region)}`),
    enabled: !!region,
  })
  const { data: rooms } = useQuery({
    queryKey: ['rooms', buildingId],
    queryFn: () => api(`/api/rooms?buildingId=${buildingId}`),
    enabled: !!buildingId,
  })

  const activeDept = hoveredDept || expandedDept
  const activeDeptObj = MAINTENANCE_DEPARTMENTS.find(d => d.name === activeDept) || null

  const handleSelectSubcategory = (deptName: string, sub: string) => {
    setCategory(deptName)
    setSubcategory(sub)
    setCatOpen(false)
    setHoveredDept(null)
    setExpandedDept(null)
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
      if (roomId) form.append('roomId', roomId)
      if (locationText) form.append('locationText', locationText)
      if (file) form.append('photo', file)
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
          <Button variant="outline" onClick={() => { setSubmitted(false); setStep(1); setSelectedPriority(''); setFileName(null); setFile(null); setDescription(''); setCategory(''); setSubcategory(''); setRegion(''); setBuildingId(''); setRoomId(''); setLocationText('') }} className="w-full">
            Submit Another
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Progress Steps */}
      <div className="flex items-center gap-0 mb-8">
        {['Issue Details', 'Location', 'Review & Submit'].map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                step > i + 1 ? 'bg-primary border-primary text-white' :
                step === i + 1 ? 'border-primary text-primary bg-primary/5' :
                'border-slate-200 text-slate-300'
              }`}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span className={`text-[10px] mt-1.5 font-medium ${step >= i + 1 ? 'text-primary' : 'text-slate-300'}`}>{s}</span>
            </div>
            {i < 2 && <div className={`flex-1 h-0.5 mb-5 mx-2 ${step > i + 1 ? 'bg-primary' : 'bg-slate-200'}`} />}
          </div>
        ))}
      </div>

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

            {step === 1 && (
              <>
                {/* Complaint Category (department + subcategory) */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-slate-400" /> Complaint Category *
                  </Label>
                  <div className="relative" ref={catRef}>
                    <button
                      type="button"
                      onClick={() => setCatOpen(o => !o)}
                      className="h-11 w-full flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-left focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                      aria-haspopup="menu"
                      aria-expanded={catOpen}
                    >
                      <span className={category && subcategory ? 'text-slate-900' : 'text-slate-400'}>
                        {category && subcategory ? `${category} — ${subcategory}` : 'Select category'}
                      </span>
                      <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${catOpen ? 'rotate-90' : ''}`} />
                    </button>

                    {catOpen && (
                      <div className="absolute z-50 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg overflow-hidden">
                        <div className="flex">
                          {/* Departments column */}
                          <div className="w-1/2 border-r border-slate-100 py-1">
                            {MAINTENANCE_DEPARTMENTS.map(dept => (
                              <button
                                key={dept.name}
                                type="button"
                                onMouseEnter={() => setHoveredDept(dept.name)}
                                onFocus={() => setHoveredDept(dept.name)}
                                onClick={() => setExpandedDept(prev => prev === dept.name ? null : dept.name)}
                                className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                                  (hoveredDept === dept.name || expandedDept === dept.name)
                                    ? 'bg-blue-50 text-blue-900 font-semibold'
                                    : 'text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {dept.name}
                              </button>
                            ))}
                          </div>
                          {/* Subcategories column */}
                          <div className="w-1/2 py-1 max-h-64 overflow-y-auto">
                            {activeDeptObj ? (
                              activeDeptObj.subcategories.map(sub => (
                                <button
                                  key={sub}
                                  type="button"
                                  onClick={() => handleSelectSubcategory(activeDeptObj.name, sub)}
                                  className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-900 transition-colors"
                                >
                                  {sub}
                                </button>
                              ))
                            ) : (
                              <div className="px-3 py-2 text-xs text-slate-400">Hover a department</div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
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
                    <SelectTrigger className="h-11"><SelectValue>{(v: string) => v ? (PRIORITY_OPTIONS.find(p=>p.value===v)?.label || v) : "Select priority"}</SelectValue></SelectTrigger>
                    <SelectContent>
                      {PRIORITY_OPTIONS.map(p => (
                        <SelectItem key={p.value} value={p.value} label={p.label}>{p.label} — {p.desc}</SelectItem>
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
              </>
            )}

            {step === 2 && (
              <>
                {/* Campus Region */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Campus Region *</Label>
                  <Select value={region} onValueChange={(v) => { setRegion(v ?? ''); setBuildingId(''); setRoomId('') }} required>
                    <SelectTrigger className="h-11"><SelectValue>{(v: string) => v || "Select campus region"}</SelectValue></SelectTrigger>
                    <SelectContent>
                      {CAMPUS_REGIONS.map(r => <SelectItem key={r} value={r} label={r}>{r}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                {/* Building */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Building *</Label>
                  <Select value={buildingId} onValueChange={(v) => { setBuildingId(v ?? ''); setRoomId('') }} disabled={!region || (buildings as any[]).length === 0}>
                    <SelectTrigger className="h-11"><SelectValue>{(v: string) => v ? ((buildings as any[]).find((b:any)=>b.id===v)?.name || v) : (!region ? "Select campus region first" : "Select building")}</SelectValue></SelectTrigger>
                    <SelectContent>
                      {(buildings as any[]).map((b: any) => <SelectItem key={b.id} value={b.id} label={b.name}>{b.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {region && !buildingsFetching && (buildings as any[]).length === 0 && (
                    <p className="text-xs text-slate-500">No buildings currently available in this region.</p>
                  )}
                </div>

                {/* Room */}
                {buildingId && (
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">Room</Label>
                    <Select value={roomId} onValueChange={(v) => setRoomId(v ?? '')}>
                      <SelectTrigger className="h-11"><SelectValue placeholder="Select room (optional)" /></SelectTrigger>
                      <SelectContent>
                        {(rooms || []).map((r: any) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Specific Location */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Specific Location / Room No.</Label>
                  <Input placeholder="e.g. Room 204, 2nd Floor" className="h-11" value={locationText} onChange={e => setLocationText(e.target.value)} />
                </div>

                {/* File Upload */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Attach Photo / Evidence (Optional)</Label>
                  <div
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
                      dragOver ? 'border-primary bg-primary/5' : 'border-slate-200 hover:border-slate-300'
                    }`}
                    onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={e => {
                      e.preventDefault()
                      setDragOver(false)
                      const f = e.dataTransfer.files[0]
                      if (f) { setFile(f); setFileName(f.name) }
                    }}
                    onClick={() => document.getElementById('file-upload')?.click()}
                  >
                    {fileName ? (
                      <div className="flex items-center justify-center gap-2 text-primary font-medium">
                        <CheckCircle className="w-5 h-5" /> {fileName}
                      </div>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm text-slate-500 font-medium">Drag & drop or <span className="text-primary">browse</span></p>
                        <p className="text-xs text-slate-400 mt-1">PNG, JPG, PDF up to 10MB</p>
                      </>
                    )}
                    <input
                      id="file-upload"
                      type="file"
                      className="hidden"
                      accept="image/*,.pdf"
                      onChange={e => {
                        const f = e.target.files?.[0]
                        if (f) { setFile(f); setFileName(f.name) }
                      }}
                    />
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 space-y-4">
                  <h3 className="text-sm font-bold text-slate-700">Review Your Submission</h3>
                  {[
                    { label: 'Category', value: category ? `${category} — ${subcategory}` : '—' },
                    { label: 'Priority', value: selectedPriority || '—' },
                    { label: 'Campus Region', value: region || '—' },
                    { label: 'Building', value: (buildings || []).find((b: any) => b.id === buildingId)?.name || '—' },
                    { label: 'Attachment', value: fileName || 'None' },
                  ].map(row => (
                    <div key={row.label} className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 font-medium">{row.label}</span>
                      <span className="text-sm font-semibold text-slate-800">{row.value}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700">By submitting, you confirm that the information provided is accurate. False reports may result in disciplinary action.</p>
                </div>
              </div>
            )}
          </CardContent>

          {error && <div className="px-6 pb-2 text-sm text-red-600">{error}</div>}
          {/* Footer Buttons */}
          <div className="px-6 pb-6 flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => step > 1 ? setStep(s => s - 1) : navigate(dashboardPath)}
            >
              {step > 1 ? 'Back' : 'Cancel'}
            </Button>

            {step < 3 ? (
              <Button
                type="button"
                onClick={() => {
                  if (step === 1 && (!category || !subcategory || !selectedPriority || !description)) {
                    setError('Please complete all required fields.')
                    return
                  }
                  if (step === 2 && (!region || !buildingId)) {
                    setError('Please select a campus region and building.')
                    return
                  }
                  setError(null)
                  setStep(s => s + 1)
                }}
                disabled={step === 1 && (!category || !subcategory || !selectedPriority || !description)}
              >
                Continue
              </Button>
            ) : (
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
            )}
          </div>
        </form>
      </Card>
    </div>
  )
}