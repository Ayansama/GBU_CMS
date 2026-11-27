import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'
import { audit } from '../lib/audit.js'
import { notify } from '../lib/notifications.js'
import { reopenUntil } from '../lib/sla.js'
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const where: any = {}
    if (req.user!.role === 'TECHNICIAN') where.technicianId = req.user!.id
    else if (req.user!.role === 'OFFICER') where.complaint = { departmentId: req.user!.departmentId }
    const wos = await prisma.workOrder.findMany({
      where,
      include: { complaint: { include: { department: true, building: true, room: true, reporter: { select: { id: true, name: true } } } }, technician: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    })
    res.json(wos)
  } catch (e) { next(e) }
})

router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const wo = await prisma.workOrder.findUnique({
      where: { id: req.params.id as string },
      include: { complaint: { include: { department: true, building: true, room: true, reporter: { select: { id: true, name: true } } } }, technician: { select: { id: true, name: true } } },
    })
    if (!wo) return res.status(404).json({ message: 'Not found' })
    if (req.user!.role === 'TECHNICIAN' && wo.technicianId !== req.user!.id) return res.status(403).json({ message: 'Forbidden' })
    if (req.user!.role === 'OFFICER' && wo.complaint.departmentId !== req.user!.departmentId) return res.status(403).json({ message: 'Forbidden' })
    if (req.user!.role === 'USER') return res.status(403).json({ message: 'Forbidden' })
    res.json(wo)
  } catch (e) { next(e) }
})

router.patch('/:id/assign', requireRole('OFFICER', 'ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({ technicianId: z.string().min(1) })
    const data = schema.parse(req.body)
    const wo = await prisma.workOrder.findUnique({ where: { id: req.params.id as string }, include: { complaint: true } })
    if (!wo) return res.status(404).json({ message: 'Not found' })
    if (req.user!.role === 'OFFICER' && wo.complaint.departmentId !== req.user!.departmentId) return res.status(403).json({ message: 'Forbidden' })
    const tech = await prisma.user.findUnique({ where: { id: data.technicianId } })
    if (!tech || tech.role !== 'TECHNICIAN' || !tech.active) return res.status(400).json({ message: 'Invalid technician' })
    if (tech.departmentId !== wo.complaint.departmentId) return res.status(400).json({ message: 'Technician must belong to the complaint department' })
    const prevTechId = wo.technicianId
    const updated = await prisma.workOrder.update({
      where: { id: wo.id },
      data: { technicianId: data.technicianId },
      include: { complaint: { include: { reporter: { select: { id: true, name: true } } } }, technician: { select: { id: true, name: true } } },
    })
    await audit({ userId: req.user!.id, complaintId: wo.complaintId, action: 'REASSIGN', entity: 'WorkOrder', entityId: wo.id, detail: tech.name })
    await notify({ userId: tech.id, complaintId: wo.complaintId, type: 'WO_REASSIGNED', title: 'Work order reassigned', message: `${wo.complaint.complaintNo} assigned to you.` })
    if (prevTechId && prevTechId !== tech.id) {
      await notify({ userId: prevTechId, complaintId: wo.complaintId, type: 'WO_REASSIGNED', title: 'Work order reassigned', message: `${wo.complaint.complaintNo} reassigned to ${tech.name}.` })
    }
    res.json(updated)
  } catch (e) { next(e) }
})

router.patch('/:id/status', requireRole('TECHNICIAN', 'ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({ status: z.enum(['IN_PROGRESS', 'COMPLETED']), notes: z.string().optional() })
    const data = schema.parse(req.body)
    const wo = await prisma.workOrder.findUnique({ where: { id: req.params.id as string }, include: { complaint: true } })
    if (!wo) return res.status(404).json({ message: 'Not found' })
    if (req.user!.role === 'TECHNICIAN' && wo.technicianId !== req.user!.id) return res.status(403).json({ message: 'Forbidden' })
    if (req.user!.role === 'OFFICER' && wo.complaint.departmentId !== req.user!.departmentId) return res.status(403).json({ message: 'Forbidden' })
    const allowed: Record<string, string[]> = {
      ASSIGNED: ['IN_PROGRESS'],
      IN_PROGRESS: ['COMPLETED'],
      REJECTED: ['IN_PROGRESS'],
    }
    if (!allowed[wo.status]?.includes(data.status)) {
      return res.status(400).json({ message: `Cannot move from ${wo.status} to ${data.status}` })
    }
    const complaintStatus = data.status === 'IN_PROGRESS' ? 'IN_PROGRESS' : 'AWAITING_INSPECTION'
    const updated = await prisma.workOrder.update({
      where: { id: wo.id },
      data: { status: data.status, notes: data.notes ?? wo.notes, completedAt: data.status === 'COMPLETED' ? new Date() : null },
      include: { complaint: true, technician: { select: { id: true, name: true } } },
    })
    await prisma.complaint.update({ where: { id: wo.complaintId }, data: { status: complaintStatus } })
    await audit({ userId: req.user!.id, complaintId: wo.complaintId, action: `WO_${data.status}`, entity: 'WorkOrder', entityId: wo.id, detail: data.notes ?? null })
    const officer = await prisma.user.findFirst({ where: { role: 'OFFICER', active: true, departmentId: wo.complaint.departmentId } })
    if (officer) await notify({ userId: officer.id, complaintId: wo.complaintId, type: 'WO_STATUS', title: 'Work order updated', message: `${wo.complaint.complaintNo} -> ${data.status}.` })
    await notify({ userId: wo.complaint.reporterId, complaintId: wo.complaintId, type: 'WO_STATUS', title: 'Work update', message: `${wo.complaint.complaintNo} is ${data.status.toLowerCase().replace('_', ' ')}.` })
    res.json(updated)
  } catch (e) { next(e) }
})

router.post('/:id/inspect', requireRole('OFFICER', 'ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({ decision: z.enum(['APPROVE', 'REJECT']), notes: z.string().optional() })
    const data = schema.parse(req.body)
    if (data.decision === 'REJECT' && (!data.notes || data.notes.trim().length < 3)) {
      return res.status(400).json({ message: 'Rejection notes are required' })
    }
    const wo = await prisma.workOrder.findUnique({ where: { id: req.params.id as string }, include: { complaint: true } })
    if (!wo) return res.status(404).json({ message: 'Not found' })
    if (req.user!.role === 'OFFICER' && wo.complaint.departmentId !== req.user!.departmentId) return res.status(403).json({ message: 'Forbidden' })
    if (wo.status !== 'COMPLETED') return res.status(400).json({ message: 'Work order not completed' })
    if (data.decision === 'APPROVE') {
      await prisma.workOrder.update({ where: { id: wo.id }, data: { status: 'APPROVED', notes: data.notes ?? wo.notes } })
      const updated = await prisma.complaint.update({
        where: { id: wo.complaintId },
        data: { status: 'CLOSED', reopenUntil: reopenUntil() },
        include: { department: true, building: true, room: true, reporter: { select: { id: true, name: true } }, workOrder: true, feedback: true, auditLogs: { orderBy: { createdAt: 'desc' }, take: 50 } },
      })
      await audit({ userId: req.user!.id, complaintId: wo.complaintId, action: 'INSPECT_APPROVE', entity: 'WorkOrder', entityId: wo.id, detail: data.notes ?? null })
      await notify({ userId: wo.complaint.reporterId, complaintId: wo.complaintId, type: 'COMPLAINT_CLOSED', title: 'Complaint closed', message: `${wo.complaint.complaintNo} closed after inspection.` })
      res.json(updated)
    } else {
      await prisma.workOrder.update({ where: { id: wo.id }, data: { status: 'REJECTED', notes: data.notes ?? wo.notes } })
      const updated = await prisma.complaint.update({
        where: { id: wo.complaintId },
        data: { status: 'IN_PROGRESS' },
        include: { department: true, building: true, room: true, reporter: { select: { id: true, name: true } }, workOrder: true, auditLogs: { orderBy: { createdAt: 'desc' }, take: 50 } },
      })
      await audit({ userId: req.user!.id, complaintId: wo.complaintId, action: 'INSPECT_REJECT', entity: 'WorkOrder', entityId: wo.id, detail: data.notes ?? null })
      if (wo.technicianId) await notify({ userId: wo.technicianId, complaintId: wo.complaintId, type: 'WO_REWORK', title: 'Rework required', message: `${wo.complaint.complaintNo} rejected: ${data.notes ?? 'rework needed'}` })
      res.json(updated)
    }
  } catch (e) { next(e) }
})

export default router