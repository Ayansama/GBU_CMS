export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function api<T = any>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  })
  if (!res.ok) {
    let message = res.statusText
    try { const body = await res.json(); if (body?.message) message = body.message } catch {}
    throw new ApiError(message, res.status)
  }
  if (res.status === 204) return null as T
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) return res.json()
  return (await res.text()) as unknown as T
}

export async function upload<T = any>(path: string, form: FormData): Promise<T> {
  const res = await fetch(path, { method: 'POST', credentials: 'include', body: form })
  if (!res.ok) {
    let message = res.statusText
    try { const body = await res.json(); if (body?.message) message = body.message } catch {}
    throw new ApiError(message, res.status)
  }
  return res.json()
}