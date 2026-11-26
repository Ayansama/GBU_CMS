import { beforeAll, describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../app.js'
import { syncCampusBuildings } from '../lib/campusSync.js'

describe('health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)
  })
})

describe('auth', () => {
  it('rejects bad credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'nope', password: 'nope' })
    expect(res.status).toBe(401)
  })
  it('logs in demo officer', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'officer.civil@gbu.ac.in', password: 'Password@123' })
    expect(res.status).toBe(200)
    expect(res.body.user.role).toBe('OFFICER')
  })
})

describe('campus buildings', () => {
  const agent = request.agent(app)

  beforeAll(async () => {
    await syncCampusBuildings()
    const res = await agent.post('/api/auth/login').send({ username: 'officer.civil@gbu.ac.in', password: 'Password@123' })
    expect(res.status).toBe(200)
  })

  it('filters buildings by region', async () => {
    const expected: Record<string, number> = {
      Hostels: 19,
      'Academic Buildings': 8,
      'Administrative Buildings': 2,
      Library: 1,
      'Shopping/Commercial Areas': 3,
      'Other University Facilities': 4,
    }

    for (const [region, count] of Object.entries(expected)) {
      const res = await agent.get(`/api/buildings?region=${encodeURIComponent(region)}`)
      expect(res.status).toBe(200)
      expect(res.body, region).toHaveLength(count)
      for (const building of res.body) expect(building.region).toBe(region)
    }
  })

  it('returns an empty list for regions without buildings', async () => {
    const res = await agent.get('/api/buildings?region=Faculty%20Blocks')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(0)
  })

  it('returns all 15 regions with live counts', async () => {
    const res = await agent.get('/api/buildings/regions')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(15)
    const byName = Object.fromEntries(res.body.map((r: { name: string; count: number }) => [r.name, r.count]))
    expect(byName.Hostels).toBe(19)
    expect(byName.Library).toBe(1)
    expect(byName['Faculty Blocks']).toBe(0)
  })
})