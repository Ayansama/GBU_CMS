import { describe, it, expect } from 'vitest'
import { CAMPUS_REGIONS, CAMPUS_BUILDINGS, buildingNamesForRegion } from '../lib/campus.js'

const EXPECTED_COUNTS: Record<string, number> = {
  Hostels: 19,
  'Faculty Blocks': 0,
  'Academic Buildings': 8,
  'Administrative Buildings': 2,
  Library: 1,
  'Sports Complex and Sports Grounds': 1,
  Auditorium: 1,
  'Guest House': 1,
  'Residential Areas': 1,
  'VC/Faculty Residences': 0,
  'Roads and Campus Infrastructure': 0,
  'Gardens and Green Areas': 0,
  'Cafeteria/Mess Areas': 0,
  'Shopping/Commercial Areas': 3,
  'Other University Facilities': 4,
}

describe('campus mapping', () => {
  it('exposes the 15 canonical regions', () => {
    expect(CAMPUS_REGIONS).toHaveLength(15)
    expect(new Set(CAMPUS_REGIONS).size).toBe(15)
  })

  it('contains 41 unique buildings, all in a known region', () => {
    expect(CAMPUS_BUILDINGS).toHaveLength(41)
    expect(new Set(CAMPUS_BUILDINGS.map((b) => b.name)).size).toBe(41)
    for (const building of CAMPUS_BUILDINGS) {
      expect(CAMPUS_REGIONS).toContain(building.region)
    }
  })

  it('maps the expected number of buildings to every region', () => {
    for (const [region, count] of Object.entries(EXPECTED_COUNTS)) {
      expect(buildingNamesForRegion(region), region).toHaveLength(count)
    }
  })
})
