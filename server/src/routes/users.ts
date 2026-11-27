import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma.js'
import { audit } from '../lib/audit.js'
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

const createSchema = z.object({
  name: z.string().min(1),
  email: z.string().min(1),
  password: z.string().min(4),
  role: z.enum(['USER', 'OFFICER', 'TECHNICIAN', 'ADMIN']),
  userGroup: z.enum(['STUDENT', 'STAFF', 'FACULTY']).optional(),
  departmentId: z.string().optional().nullable(),
  active: z.boolean().optional(),
})

router.get('/', requireRole('ADMIN', 'OFFICER'), async (req: AuthRequest, res, next) => {
  try {
    const where: any = {}
    if (req.user!.role === 'OFFICER') where.departmentId = req.user!.departmentId
    const users = await prisma.user.findMany({
      where,
      select: { id: true, name: true, email: true, role: true, userGroup: true, departmentId: true, active: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    })
    res.json(users)
  } catch (e) { next(e) }
})

router.post('/', requireRole('ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const data = createSchema.parse(req.body)
    if ((data.role === 'OFFICER' || data.role === 'TECHNICIAN') && !data.departmentId) {
      return res.status(400).json({ message: 'Department is required for officers and technicians' })
    }
    const exists = await prisma.user.findUnique({ where: { email: data.email } })
    if (exists) return res.status(409).json({ message: 'Email already in use' })
    if (data.role === 'OFFICER' && data.active !== false) {
      const existing = await prisma.user.findFirst({ where: { role: 'OFFICER', active: true, departmentId: data.departmentId } })
      if (existing) return res.status(409).json({ message: 'Department already has an active officer' })
    }
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: await bcrypt.hash(data.password, 10),
        role: data.role,
        userGroup: data.userGroup ?? null,
        departmentId: data.departmentId ?? null,
        active: data.active ?? true,
      },
      select: { id: true, name: true, email: true, role: true, userGroup: true, departmentId: true, active: true },
    })
    await audit({ userId: req.user!.id, action: 'CREATE', entity: 'User', entityId: user.id, detail: user.email })
    res.status(201).json(user)
  } catch (e) { next(e) }
})

router.patch('/:id', requireRole('ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const data = createSchema.partial().omit({ password: true }).parse(req.body)
    const payload: any = { ...data }
    if (req.body.password) payload.password = await bcrypt.hash(req.body.password, 10)
    const user = await prisma.user.update({
      where: { id: req.params.id as string },
      data: payload,
      select: { id: true, name: true, email: true, role: true, userGroup: true, departmentId: true, active: true },
    })
    await audit({ userId: req.user!.id, action: 'UPDATE', entity: 'User', entityId: user.id })
    res.json(user)
  } catch (e) { next(e) }
})

router.delete('/:id', requireRole('ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id as string } })
    await audit({ userId: req.user!.id, action: 'DELETE', entity: 'User', entityId: req.params.id as string })
    res.json({ ok: true })
  } catch (e) { next(e) }
})



router.get('/technicians', requireRole('OFFICER', 'ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const where: any = { role: 'TECHNICIAN' }
    if (req.user!.role === 'OFFICER') where.departmentId = req.user!.departmentId
    const techs = await prisma.user.findMany({
      where,
      select: { id: true, name: true, email: true, departmentId: true, active: true },
    })
    const withLoad = await Promise.all(techs.map(async t => {
      const active = await prisma.workOrder.count({ where: { technicianId: t.id, status: { in: ['ASSIGNED', 'IN_PROGRESS'] } } })
      const completed = await prisma.workOrder.count({ where: { technicianId: t.id, status: { in: ['COMPLETED', 'APPROVED'] } } })
      return { ...t, activeWorkOrders: active, completedWorkOrders: completed }
    }))
    res.json(withLoad)
  } catch (e) { next(e) }
})
export default router