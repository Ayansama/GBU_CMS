import type { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../lib/jwt.js'
import { prisma } from '../lib/prisma.js'

export interface AuthRequest extends Request {
  user?: { id: string; role: string; departmentId: string | null; active: boolean }
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ message: 'Unauthorized' })
  try {
    const payload = verifyToken(token)
    const dbUser = await prisma.user.findUnique({ where: { id: payload.userId }, select: { id: true, role: true, departmentId: true, active: true } })
    if (!dbUser || !dbUser.active) return res.status(401).json({ message: 'Unauthorized' })
    req.user = { id: dbUser.id, role: dbUser.role, departmentId: dbUser.departmentId, active: dbUser.active }
    next()
  } catch {
    res.status(401).json({ message: 'Invalid token' })
  }
}

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' })
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' })
    next()
  }
}
