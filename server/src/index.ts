import app from './app.js'
import { prisma } from './lib/prisma.js'

const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
  console.log(`GBU-CMS API running on http://localhost:${PORT}`)
})

process.on('SIGINT', async () => {
  await prisma.$disconnect()
  process.exit(0)
})