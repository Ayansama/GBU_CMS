import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { requireAuth, type AuthRequest } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const items = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    res.json(items)
  } catch (e) { next(e) }
})

router.patch('/:id/read', async (req: AuthRequest, res, next) => {
  try {
    const n = await prisma.notification.updateMany({
      where: { id: req.params.id as string, userId: req.user!.id },
      data: { read: true },
    })
    res.json({ ok: n.count > 0 })
  } catch (e) { next(e) }
})

router.post('/read-all', async (req: AuthRequest, res, next) => {
  try {
    await prisma.notification.updateMany({ where: { userId: req.user!.id }, data: { read: true } })
    res.json({ ok: true })
  } catch (e) { next(e) }
})

export default router