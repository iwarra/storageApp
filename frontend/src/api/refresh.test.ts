import { beforeEach, describe, expect, it, vi } from 'vitest'

const newTokens = { accessToken: 'new-access', refreshToken: 'new-refresh' }

const json = (status: number, body: unknown = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

// A fake API: protected paths accept only the new access token
let refreshResponse: () => Response | Promise<Response>
let calls: string[]
let storage: Map<string, string>

async function fakeFetch(url: string, init: RequestInit) {
  const path = new URL(url).pathname
  calls.push(path)

  if (path === '/api/auth/refresh') return refreshResponse()
  if (path === '/api/auth/login') return json(401)

  const token = new Headers(init.headers).get('Authorization')
  return token === 'Bearer new-access' ? json(200) : json(401)
}

const refreshCalls = () => calls.filter((path) => path === '/api/auth/refresh')

async function load() {
  const { request } = await import('./client.ts')
  const session = await import('./session.ts')
  const tokens = await import('./tokens.ts')
  const { queryClient } = await import('./queryClient.ts')
  tokens.saveTokens({ accessToken: 'old', refreshToken: 'old-refresh' })

  const sessionEnded = vi.fn()
  session.onSessionEnded(sessionEnded)

  return { request, session, tokens, sessionEnded, queryClient }
}

beforeEach(() => {
  // Fresh modules, so no token or pending refresh leaks between tests
  vi.resetModules()
  calls = []
  storage = new Map()
  refreshResponse = () => json(200, newTokens)

  vi.stubEnv('VITE_API_URL', 'http://api.test')
  vi.stubGlobal('fetch', fakeFetch)
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  })
})

describe('refresh on 401', () => {
  it('refreshes, saves both tokens and retries once', async () => {
    const { request, tokens } = await load()

    await request('GET', '/api/locations')

    expect(calls).toEqual([
      '/api/locations',
      '/api/auth/refresh',
      '/api/locations',
    ])
    expect(tokens.getAccessToken()).toBe('new-access')
    expect(tokens.getRefreshToken()).toBe('new-refresh')
  })

  it('shares one refresh between calls that fail together', async () => {
    const { request } = await load()

    await Promise.all([
      request('GET', '/api/locations'),
      request('GET', '/api/locations'),
      request('GET', '/api/locations'),
    ])

    expect(refreshCalls()).toHaveLength(1)
  })

  it('does not loop when the retry also gets 401', async () => {
    refreshResponse = () => json(200, { ...newTokens, accessToken: 'bad' })
    const { request } = await load()

    await expect(request('GET', '/api/locations')).rejects.toMatchObject({
      status: 401,
    })
    expect(refreshCalls()).toHaveLength(1)
  })

  it('ends the session when the refresh token is rejected', async () => {
    refreshResponse = () => json(401)
    const { request, tokens, sessionEnded, queryClient } = await load()
    queryClient.setQueryData(['locations'], [])

    await expect(request('GET', '/api/locations')).rejects.toMatchObject({
      status: 401,
    })
    expect(queryClient.getQueryData(['locations'])).toBeUndefined()
    expect(tokens.getRefreshToken()).toBeNull()
    expect(sessionEnded).toHaveBeenCalledOnce()
  })

  it.each([
    ['a 503', () => json(503)],
    ['a network error', () => Promise.reject(new TypeError('offline'))],
  ])('keeps the session after %s', async (_, response) => {
    refreshResponse = response
    const { request, tokens, sessionEnded } = await load()

    await expect(request('GET', '/api/locations')).rejects.toThrow()

    expect(tokens.getRefreshToken()).toBe('old-refresh')
    expect(sessionEnded).not.toHaveBeenCalled()
  })

  it('does not refresh after a wrong password', async () => {
    const { request } = await load()

    await expect(request('POST', '/api/auth/login')).rejects.toMatchObject({
      status: 401,
    })
    expect(refreshCalls()).toHaveLength(0)
  })

  it('stays logged out if the user logs out during a refresh', async () => {
    const { session, tokens } = await load()
    refreshResponse = () => {
      tokens.clearTokens()
      return json(200, newTokens)
    }

    await expect(session.refreshSession()).resolves.toBe(false)
    expect(tokens.getAccessToken()).toBeNull()
    expect(tokens.getRefreshToken()).toBeNull()
  })
})
