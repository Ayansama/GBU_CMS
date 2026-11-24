import multer from 'multer'
import path from 'path'
import fs from 'fs'

const dir = path.resolve(process.cwd(), 'uploads')
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, dir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`)
  },
})

const allowed = (mime: string) => /image\/(png|jpe?g)|application\/pdf/.test(mime)

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = allowed(file.mimetype)
    ;(cb as any)(ok ? null : new Error('Unsupported file type'), ok)
  },
})