import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'
import { audit } from '../lib/audit.js'
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

const schema = z.object({ name: z.string().min(1) })

router.get('/', async (_req, res, next) => {
  try { res.json(await prisma.department.findMany({ orderBy: { name: 'asc' } })) }
  catch (e) { next(e) }
})

router.post('/', requireRole('ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const data = schema.parse(req.body)
    const d = await prisma.department.create({ data })
    await audit({ userId: req.user!.id, action: 'CREATE', entity: 'Department', entityId: d.id, detail: d.name })
    res.status(201).json(d)
  } catch (e) { next(e) }
})

router.patch('/:id', requireRole('ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    const data = schema.parse(req.body)
    const d = await prisma.department.update({ where: { id: req.params.id as string }, data })
    await audit({ userId: req.user!.id, action: 'UPDATE', entity: 'Department', entityId: d.id, detail: d.name })
    res.json(d)
  } catch (e) { next(e) }
})

router.delete('/:id', requireRole('ADMIN'), async (req: AuthRequest, res, next) => {
  try {
    await prisma.department.delete({ where: { id: req.params.id as string } })
    await audit({ userId: req.user!.id, action: 'DELETE', entity: 'Department', entityId: req.params.id as string })
    res.json({ ok: true })
  } catch (e) { next(e) }
})

export default router