import { afterEach, beforeEach, expect, it, vi } from 'vitest'

let serverIsUp: boolean

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
  serverIsUp = false

  vi.stubEnv('VITE_API_URL', 'http://api.test')
  vi.stubGlobal('localStorage', { getItem: () => null })
  vi.stubGlobal('fetch', async () => {
    if (!serverIsUp) throw new TypeError('offline')
    return new Response()
  })
})

afterEach(() => {
  vi.useRealTimers()
})

it('reports waking, offers a retry and resolves once the server answers', async () => {
  const server = await import('./wakeServer.ts')
  const resolved = vi.fn()
  void server.waitForServer().then(resolved)

  await vi.advanceTimersByTimeAsync(2_000)
  expect(server.getServerStatus()).toBe('waking')

  await vi.advanceTimersByTimeAsync(60_000)
  expect(server.getServerStatus()).toBe('unreachable')
  expect(resolved).not.toHaveBeenCalled()

  serverIsUp = true
  server.retryServer()
  await vi.advanceTimersByTimeAsync(0)
  expect(server.getServerStatus()).toBe('ready')
  expect(resolved).toHaveBeenCalled()
})

it('counts as awaited only once someone waits for the server', async () => {
  const server = await import('./wakeServer.ts')
  server.startWaking()

  await vi.advanceTimersByTimeAsync(2_000)
  expect(server.getServerStatus()).toBe('waking')
  expect(server.isServerAwaited()).toBe(false)

  void server.waitForServer()
  expect(server.isServerAwaited()).toBe(true)
})

it('checks again when someone starts waiting after it gave up', async () => {
  const server = await import('./wakeServer.ts')
  server.startWaking()
  await vi.advanceTimersByTimeAsync(62_000)
  expect(server.getServerStatus()).toBe('unreachable')

  serverIsUp = true
  void server.waitForServer()
  await vi.advanceTimersByTimeAsync(0)
  expect(server.getServerStatus()).toBe('ready')
})
