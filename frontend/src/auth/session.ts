import { ApiError, send } from '../http.ts'
import { waitForServer } from '../server/wakeServer.ts'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
  tokensSchema,
} from './tokens.ts'

let sessionEndedHandler = () => {}

export function onSessionEnded(handler: () => void): void {
  sessionEndedHandler = handler
}

let pendingRefresh: Promise<boolean> | null = null

export function refreshSession(): Promise<boolean> {
  pendingRefresh ??= refresh().finally(() => {
    pendingRefresh = null
  })
  return pendingRefresh
}

async function refresh(): Promise<boolean> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return false

  try {
    const tokens = await send('POST', '/api/auth/refresh', {
      body: { refreshToken },
      schema: tokensSchema,
    })
    if (getRefreshToken() !== refreshToken) return false
    saveTokens(tokens)
    return true
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) throw error
    if (getRefreshToken() === refreshToken) {
      clearTokens()
      sessionEndedHandler()
    }
    return false
  }
}

export const auth = {
  hasSession: () => getRefreshToken() !== null,

  restore: async () => {
    if (getAccessToken() || !getRefreshToken()) return
    await waitForServer()
    await refreshSession().catch(() => {})
  },

  logout: clearTokens,
}

export type Auth = typeof auth
