import { prisma } from './prisma.js'
import { CAMPUS_BUILDINGS } from './campus.js'

/**
 * Idempotently align the seeded buildings with the canonical campus mapping.
 *
 * The `region` column was added after the original building rows existed, so a
 * database that was migrated but not re-seeded can contain buildings with a
 * NULL (or stale) region. That makes every region filter return zero rows.
 *
 * Upserting by the unique building name fixes those rows in place without
 * creating duplicates and without deleting any administrator-added buildings.
 */
export async function syncCampusBuildings(): Promise<void> {
  await prisma.$transaction(
    CAMPUS_BUILDINGS.map((b) =>
      prisma.building.upsert({
        where: { name: b.name },
        update: { category: b.category, region: b.region },
        create: { name: b.name, category: b.category, region: b.region },
      }),
    ),
  )
}
