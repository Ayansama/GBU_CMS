import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import cookieParser from 'cookie-parser'
import path from 'path'
import authRoutes from './routes/auth.js'
import userRoutes from './routes/users.js'
import departmentRoutes from './routes/departments.js'
import buildingRoutes from './routes/buildings.js'
import roomRoutes from './routes/rooms.js'
import complaintRoutes from './routes/complaints.js'
import workOrderRoutes from './routes/workOrders.js'
import notificationRoutes from './routes/notifications.js'
import auditRoutes from './routes/audit.js'
import dashboardRoutes from './routes/dashboard.js'
import reportRoutes from './routes/reports.js'
import { errorHandler } from './middleware/error.js'

const app = express()

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174').split(',').map(s => s.trim())

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({ origin: (origin, cb) => {
  if (!origin || allowedOrigins.includes(origin)) return cb(null, true)
  cb(new Error('Not allowed by CORS'))
}, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')))

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false })
app.use('/api/auth/login', authLimiter)

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/departments', departmentRoutes)
app.use('/api/buildings', buildingRoutes)
app.use('/api/rooms', roomRoutes)
app.use('/api/complaints', complaintRoutes)
app.use('/api/work-orders', workOrderRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/audit-logs', auditRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/reports', reportRoutes)

app.get('/api/health', (_req, res) => res.json({ ok: true }))

// multer error handler
app.use((err: any, _req: any, res: any, next: any) => {
  if (err?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'File too large (max 10 MB)' })
  if (err?.message === 'Unsupported file type') return res.status(415).json({ message: err.message })
  next(err)
})
app.use(errorHandler)

export default app