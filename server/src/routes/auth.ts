import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma.js'
import { requireAuth, type AuthRequest } from '../middleware/auth.js'
import { signToken } from '../lib/jwt.js'
import { audit } from '../lib/audit.js'

const router = Router()

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
})

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = loginSchema.parse(req.body)
    const user = await prisma.user.findUnique({ where: { email: username } })
      ?? await prisma.user.findFirst({ where: { name: username } })
    if (!user || !user.active) return res.status(401).json({ message: 'Invalid credentials' })
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' })
    const token = signToken({ userId: user.id, role: user.role })
    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    await audit({ userId: user.id, action: 'LOGIN', entity: 'User', entityId: user.id })
    res.json({ user: { id: user.id, name: user.name, role: user.role, userGroup: user.userGroup, departmentId: user.departmentId } })
  } catch (e) {
    next(e)
  }
})

router.post('/logout', (req, res) => {
  res.clearCookie('token')
  res.json({ ok: true })
})

router.post('/change-password', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(4) })
    const data = schema.parse(req.body)
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } })
    if (!user) return res.status(404).json({ message: 'Not found' })
    const ok = await bcrypt.compare(data.currentPassword, user.password)
    if (!ok) return res.status(400).json({ message: 'Current password is incorrect' })
    await prisma.user.update({ where: { id: user.id }, data: { password: await bcrypt.hash(data.newPassword, 10) } })
    await audit({ userId: user.id, action: 'CHANGE_PASSWORD', entity: 'User', entityId: user.id })
    res.json({ ok: true })
  } catch (e) { next(e) }
})

router.get('/me', requireAuth, async (req: AuthRequest, res, next) => {
  // requireAuth applied at mount
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } })
    if (!user) return res.status(404).json({ message: 'Not found' })
    res.json({ user: { id: user.id, name: user.name, role: user.role, userGroup: user.userGroup, departmentId: user.departmentId } })
  } catch (e) {
    next(e)
  }
})

export default router