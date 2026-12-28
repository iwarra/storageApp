import { send } from '../http.ts'

export type ServerStatus = 'checking' | 'waking' | 'unreachable' | 'ready'

const slowAfterMs = 2_000
const giveUpAfterMs = 60_000
const retryDelayMs = 3_000
const attemptTimeoutMs = 30_000

let status: ServerStatus = 'checking'
const listeners = new Set<() => void>()

// True once someone has to wait for the server, such as after clicking log in
let awaited = false

function notify() {
  listeners.forEach((listener) => listener())
}

function setStatus(next: ServerStatus) {
  status = next
  notify()
}

export const getServerStatus = () => status
export const isServerAwaited = () => awaited

export function subscribeToServerStatus(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

let markReady: () => void
const ready = new Promise<void>((resolve) => {
  markReady = resolve
})
let started = false

// Wakes the server in the background, without showing anything
export function startWaking(): void {
  if (started) return
  started = true
  void ping()
}

export function waitForServer(): Promise<void> {
  if (!awaited) {
    awaited = true
    notify()
  }

  if (status === 'unreachable') {
    // Try again quietly first, so a server that is now up shows no spinner
    setStatus('checking')
    void ping()
  } else {
    startWaking()
  }
  return ready
}

export function retryServer(): void {
  if (status !== 'unreachable') return
  setStatus('waking')
  void ping()
}

async function ping(): Promise<void> {
  const slowTimer = setTimeout(() => setStatus('waking'), slowAfterMs)
  const deadline = Date.now() + giveUpAfterMs

  while (Date.now() < deadline) {
    try {
      await send('GET', '/health/db', {
        signal: AbortSignal.timeout(attemptTimeoutMs),
      })
      clearTimeout(slowTimer)
      setStatus('ready')
      markReady()
      return
    } catch {
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs))
    }
  }

  clearTimeout(slowTimer)
  setStatus('unreachable')
}
