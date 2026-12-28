import { z } from 'zod'

const refreshTokenKey = 'boxy.refreshToken'

let accessToken: string | null = null

export const tokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
})

type Tokens = z.infer<typeof tokensSchema>

export function saveTokens(tokens: Tokens): void {
  accessToken = tokens.accessToken
  localStorage.setItem(refreshTokenKey, tokens.refreshToken)
}

export function getAccessToken(): string | null {
  return accessToken
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(refreshTokenKey)
}

export function clearTokens(): void {
  accessToken = null
  localStorage.removeItem(refreshTokenKey)
}
