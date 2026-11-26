import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'
import { audit } from '../lib/audit.js'
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

const schema = z.object({ name: z.string().min(1), category: z.string().optional().nullable(), region: z.string().optional().nullable(), departmentId: z.string().optional().nullable() })

router.get('/', async (req, res, next) => {
  try {
    const { region } = req.query as { region?: string }
    const where: any = {}
    if (region) where.region = region
    res.json(await prisma.building.findMany({ where, include: { department: true }, orderBy: { name: 'asc' } }))
  } catch (e) { next(e) }
})

router.post('/', requireRole('ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const data = schema.parse(req.body)
    const b = await prisma.building.create({ data: { name: data.name, category: data.category ?? null, region: data.region ?? null, departmentId: data.departmentId ?? null } })
    await audit({ userId: req.user!.id, action: 'CREATE', entity: 'Building', entityId: b.id, detail: b.name })
    res.status(201).json(b)
  } catch (e) { next(e) }
})

router.patch('/:id', requireRole('ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const data = schema.parse(req.body)
    const b = await prisma.building.update({ where: { id: req.params.id as string }, data: { name: data.name, category: data.category ?? null, region: data.region ?? null, departmentId: data.departmentId ?? null } })
    await audit({ userId: req.user!.id, action: 'UPDATE', entity: 'Building', entityId: b.id, detail: b.name })
    res.json(b)
  } catch (e) { next(e) }
})

router.delete('/:id', requireRole('ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    await prisma.building.delete({ where: { id: req.params.id as string } })
    await audit({ userId: req.user!.id, action: 'DELETE', entity: 'Building', entityId: req.params.id as string })
    res.json({ ok: true })
  } catch (e) { next(e) }
})

export default router