const refreshTokenKey = 'boxy.refreshToken'

let accessToken: string | null = null

type Tokens = {
  accessToken: string
  refreshToken: string
}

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
