import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'
import { audit } from '../lib/audit.js'
import { slaTargetAt, reopenUntil } from '../lib/sla.js'
import { notify } from '../lib/notifications.js'
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'

const router = Router()
router.use(requireAuth)

const createSchema = z.object({
  departmentId: z.string().optional().nullable(),
  buildingId: z.string().optional().nullable(),
  roomId: z.string().optional().nullable(),
  locationText: z.string().optional(),
  category: z.string().min(1),
  subcategory: z.string().optional().nullable(),
  region: z.string().optional().nullable(),
  description: z.string().min(3),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
})

async function nextComplaintNo() {
  const counter = await prisma.complaintCounter.upsert({
    where: { id: 'singleton' },
    update: { seq: { increment: 1 } },
    create: { id: 'singleton', seq: 1001 },
  })
  return `C-${counter.seq}`
}

router.post('/', upload.single('photo'), async (req: AuthRequest, res, next) => {
  try {
    const body = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body
    const data = createSchema.parse(body)
    let departmentId = data.departmentId ?? null
    if (!departmentId) {
      const cat = (data.category || '').toLowerCase()
      const deptName = cat.includes('horticulture') ? 'Horticulture' : cat.includes('electrical') ? 'Electrical Maintenance' : 'Civil Maintenance'
      const dept = await prisma.department.findFirst({ where: { name: deptName } }) ?? await prisma.department.findFirst()
      departmentId = dept?.id ?? null
    }
    if (!departmentId) return res.status(400).json({ message: 'No department available' })
    const complaintNo = await nextComplaintNo()
    const complaint = await prisma.complaint.create({
      data: {
        complaintNo,
        reporterId: req.user!.id,
        departmentId,
        buildingId: data.buildingId ?? null,
        roomId: data.roomId ?? null,
        locationText: data.locationText ?? null,
        category: data.category,
        subcategory: data.subcategory ?? null,
        region: data.region ?? null,
        description: data.description,
        priority: data.priority,
        photoPath: req.file ? `/uploads/${req.file.filename}` : null,
        status: 'REGISTERED',
        slaTargetAt: slaTargetAt(data.priority),
      },
      include: { department: true, building: true, room: true, reporter: { select: { id: true, name: true, email: true } } },
    })
    await audit({ userId: req.user!.id, complaintId: complaint.id, action: 'CREATE', entity: 'Complaint', entityId: complaint.id, detail: complaintNo })
    // notify officers
    const officers = await prisma.user.findMany({ where: { role: 'OFFICER', active: true } })
    await Promise.all(officers.map(o => notify({ userId: o.id, complaintId: complaint.id, type: 'COMPLAINT_CREATED', title: 'New complaint', message: `${complaintNo} registered (${data.priority})` })))
    res.status(201).json(complaint)
  } catch (e) { next(e) }
})

router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const { status, departmentId } = req.query as { status?: string; departmentId?: string }
    const where: any = {}
    if (status) where.status = status
    if (departmentId) where.departmentId = departmentId
    if (req.user!.role === 'USER') where.reporterId = req.user!.id
    if (req.user!.role === 'TECHNICIAN') where.workOrder = { technicianId: req.user!.id }
    const complaints = await prisma.complaint.findMany({
      where,
      include: { department: true, building: true, room: true, reporter: { select: { id: true, name: true } }, workOrder: { include: { technician: { select: { id: true, name: true } } } } },
      orderBy: { createdAt: 'desc' },
    })
    res.json(complaints)
  } catch (e) { next(e) }
})

router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const c = await prisma.complaint.findUnique({
      where: { id: req.params.id as string },
      include: { department: true, building: true, room: true, reporter: { select: { id: true, name: true, email: true } }, workOrder: { include: { technician: { select: { id: true, name: true } } } }, feedback: true, auditLogs: { include: { user: { select: { id: true, name: true, role: true } } }, orderBy: { createdAt: 'desc' }, take: 50 } },
    })
    if (!c) return res.status(404).json({ message: 'Not found' })
    if (req.user!.role === 'USER' && c.reporterId !== req.user!.id) return res.status(403).json({ message: 'Forbidden' })
    if (req.user!.role === 'TECHNICIAN' && c.workOrder?.technicianId !== req.user!.id) return res.status(403).json({ message: 'Forbidden' })
    res.json(c)
  } catch (e) { next(e) }
})

router.post('/:id/verify', requireRole('OFFICER', 'ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({ departmentId: z.string().optional(), category: z.string().optional(), subcategory: z.string().optional(), region: z.string().optional(), priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional() })
    const data = schema.parse(req.body)
    const c = await prisma.complaint.update({
      where: { id: req.params.id as string },
      data: {
        status: 'VERIFIED',
        departmentId: data.departmentId ?? undefined,
        category: data.category ?? undefined,
        subcategory: data.subcategory ?? undefined,
        region: data.region ?? undefined,
        priority: data.priority ?? undefined,
        slaTargetAt: data.priority ? slaTargetAt(data.priority) : undefined,
      },
      include: { department: true, building: true, room: true, reporter: { select: { id: true, name: true } } },
    })
    await audit({ userId: req.user!.id, complaintId: c.id, action: 'VERIFY', entity: 'Complaint', entityId: c.id })
    await notify({ userId: c.reporterId, complaintId: c.id, type: 'COMPLAINT_VERIFIED', title: 'Complaint verified', message: `${c.complaintNo} has been verified.` })
    res.json(c)
  } catch (e) { next(e) }
})

router.post('/:id/invalidate', requireRole('OFFICER', 'ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({ reason: z.string().min(3) })
    const data = schema.parse(req.body)
    const c = await prisma.complaint.update({
      where: { id: req.params.id as string },
      data: { status: 'INVALID', invalidReason: data.reason },
      include: { department: true, reporter: { select: { id: true, name: true } } },
    })
    await audit({ userId: req.user!.id, complaintId: c.id, action: 'INVALIDATE', entity: 'Complaint', entityId: c.id, detail: data.reason })
    await notify({ userId: c.reporterId, complaintId: c.id, type: 'COMPLAINT_INVALID', title: 'Complaint closed as invalid', message: `${c.complaintNo}: ${data.reason}` })
    res.json(c)
  } catch (e) { next(e) }
})

router.post('/:id/assign', requireRole('OFFICER', 'ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({ technicianId: z.string().min(1) })
    const data = schema.parse(req.body)
    const c = await prisma.complaint.findUnique({ where: { id: req.params.id as string } })
    if (!c) return res.status(404).json({ message: 'Not found' })
    if (c.status !== 'VERIFIED') return res.status(400).json({ message: 'Complaint must be verified first' })
    const tech = await prisma.user.findUnique({ where: { id: data.technicianId } })
    if (!tech || tech.role !== 'TECHNICIAN') return res.status(400).json({ message: 'Invalid technician' })
    const wo = await prisma.workOrder.create({
      data: { complaintId: c.id, technicianId: data.technicianId, status: 'ASSIGNED' },
    })
    const updated = await prisma.complaint.update({
      where: { id: c.id },
      data: { status: 'ASSIGNED' },
      include: { department: true, building: true, room: true, reporter: { select: { id: true, name: true } }, workOrder: { include: { technician: { select: { id: true, name: true } } } } },
    })
    await audit({ userId: req.user!.id, complaintId: c.id, action: 'ASSIGN', entity: 'WorkOrder', entityId: wo.id, detail: tech.name })
    await notify({ userId: tech.id, complaintId: c.id, type: 'WO_ASSIGNED', title: 'New work order', message: `${c.complaintNo} assigned to you.` })
    await notify({ userId: c.reporterId, complaintId: c.id, type: 'WO_ASSIGNED', title: 'Technician assigned', message: `${c.complaintNo} assigned to ${tech.name}.` })
    res.json(updated)
  } catch (e) { next(e) }
})

router.post('/:id/reopen', requireRole('USER'), async (req: AuthRequest, res, next) => {
  try {
    const c = await prisma.complaint.findUnique({ where: { id: req.params.id as string } })
    if (!c) return res.status(404).json({ message: 'Not found' })
    if (c.reporterId !== req.user!.id) return res.status(403).json({ message: 'Forbidden' })
    if (c.status !== 'CLOSED') return res.status(400).json({ message: 'Only closed complaints can be reopened' })
    if (c.reopenUntil && new Date() > c.reopenUntil) return res.status(400).json({ message: 'Reopen window has expired' })
    const reason = (req.body?.reason as string | undefined)?.trim() || null
    const updated = await prisma.complaint.update({
      where: { id: c.id },
      data: { status: 'REOPENED' },
      include: { department: true, building: true, room: true, reporter: { select: { id: true, name: true } }, workOrder: true },
    })
    if (updated.workOrder) {
      await prisma.workOrder.update({ where: { id: updated.workOrder.id }, data: { status: 'ASSIGNED', completedAt: null } })
    }
    await audit({ userId: req.user!.id, complaintId: c.id, action: 'REOPEN', entity: 'Complaint', entityId: c.id, detail: reason })
    const officers = await prisma.user.findMany({ where: { role: 'OFFICER', active: true } })
    await Promise.all(officers.map(o => notify({ userId: o.id, complaintId: c.id, type: 'COMPLAINT_REOPENED', title: 'Complaint reopened', message: `${c.complaintNo} reopened by user.` })))
    res.json(updated)
  } catch (e) { next(e) }
})

router.post('/:id/feedback', requireRole('USER'), async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({ rating: z.number().int().min(1).max(5), comment: z.string().min(1) })
    const data = schema.parse(req.body)
    const c = await prisma.complaint.findUnique({ where: { id: req.params.id as string } })
    if (!c) return res.status(404).json({ message: 'Not found' })
    if (c.reporterId !== req.user!.id) return res.status(403).json({ message: 'Forbidden' })
    if (c.status !== 'CLOSED') return res.status(400).json({ message: 'Feedback only after closure' })
    const existingFb = await prisma.feedback.findUnique({ where: { complaintId: c.id } })
    if (existingFb) return res.status(409).json({ message: 'Feedback already submitted' })
    const fb = await prisma.feedback.create({ data: { complaintId: c.id, userId: req.user!.id, rating: data.rating, comment: data.comment } })
    await audit({ userId: req.user!.id, complaintId: c.id, action: 'FEEDBACK', entity: 'Feedback', entityId: fb.id })
    res.status(201).json(fb)
  } catch (e) { next(e) }
})

export default router