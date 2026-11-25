import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../app.js'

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