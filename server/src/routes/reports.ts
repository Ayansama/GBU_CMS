import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth, requireRole('OFFICER', 'ADMIN'))

router.get('/complaints.csv', async (_req, res, next) => {
  try {
    const rows = await prisma.complaint.findMany({
      include: { department: true, reporter: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    })
    const csv = [
      ['Complaint No', 'Reporter', 'Department', 'Category', 'Priority', 'Status', 'Created At'],
      ...rows.map(r => [r.complaintNo, r.reporter.name, r.department.name, r.category, r.priority, r.status, r.createdAt.toISOString()]),
    ].map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', 'attachment; filename="complaints.csv"')
    res.send(csv)
  } catch (e) { next(e) }
})

export default router