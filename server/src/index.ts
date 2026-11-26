import app from './app.js'
import { prisma } from './lib/prisma.js'
import { syncCampusBuildings } from './lib/campusSync.js'

const PORT = process.env.PORT || 4000

async function start() {
  // Self-heal legacy rows where the region column was added after seeding.
  await syncCampusBuildings()

  app.listen(PORT, () => {
    console.log(`GBU-CMS API running on http://localhost:${PORT}`)
  })
}

start().catch((err) => {
  console.error('Failed to start GBU-CMS API', err)
  process.exit(1)
})

process.on('SIGINT', async () => {
  await prisma.$disconnect()
  process.exit(0)
})
