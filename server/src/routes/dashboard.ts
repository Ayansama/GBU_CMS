import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { requireAuth } from '../middleware/auth.js'
import type { AuthRequest } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

router.get('/summary', async (req: AuthRequest, res, next) => {
  try {
    const role = req.user!.role
    const where: any = role === 'USER' ? { reporterId: req.user!.id }
      : role === 'OFFICER' ? { departmentId: req.user!.departmentId }
      : role === 'TECHNICIAN' ? { workOrder: { technicianId: req.user!.id } }
      : {}
    const [total, byStatus, byDept] = await Promise.all([
      prisma.complaint.count({ where }),
      prisma.complaint.groupBy({ by: ['status'], where, _count: { _all: true } }),
      prisma.complaint.groupBy({ by: ['departmentId'], where, _count: { _all: true } }),
    ])
    const departments = await prisma.department.findMany()
    const deptMap = Object.fromEntries(departments.map(d => [d.id, d.name]))
    const now = new Date()
    const overdue = await prisma.complaint.count({
      where: { ...where, status: { notIn: ['CLOSED', 'INVALID'] }, slaTargetAt: { lt: now } },
    })
    res.json({
      total,
      overdue,
      byStatus: byStatus.map(s => ({ status: s.status, count: s._count._all })),
      byDepartment: byDept.map(d => ({ department: deptMap[d.departmentId] ?? d.departmentId, count: d._count._all })),
    })
  } catch (e) { next(e) }
})

export default router