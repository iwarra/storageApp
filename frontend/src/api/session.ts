import { ApiError, send } from './http.ts'
import { queryClient } from './queryClient.ts'
import { waitForServer } from './wakeServer.ts'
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

function endSession(): void {
  clearTokens()
  queryClient.clear()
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
      endSession()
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

  logout: endSession,
}

export type Auth = typeof auth
