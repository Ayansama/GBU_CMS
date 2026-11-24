import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'
import { audit } from '../lib/audit.js'
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

const schema = z.object({ name: z.string().min(1), buildingId: z.string().min(1) })

router.get('/', async (req, res, next) => {
  try {
    const buildingId = req.query.buildingId as string | undefined
    const rooms = await prisma.room.findMany({
      where: buildingId ? { buildingId } : undefined,
      include: { building: true },
      orderBy: { name: 'asc' },
    })
    res.json(rooms)
  } catch (e) { next(e) }
})

router.post('/', requireRole('ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const data = schema.parse(req.body)
    const r = await prisma.room.create({ data })
    await audit({ userId: req.user!.id, action: 'CREATE', entity: 'Room', entityId: r.id, detail: r.name })
    res.status(201).json(r)
  } catch (e) { next(e) }
})

router.delete('/:id', requireRole('ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    await prisma.room.delete({ where: { id: req.params.id as string } })
    await audit({ userId: req.user!.id, action: 'DELETE', entity: 'Room', entityId: req.params.id as string })
    res.json({ ok: true })
  } catch (e) { next(e) }
})

export default router