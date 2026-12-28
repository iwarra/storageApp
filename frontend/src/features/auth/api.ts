import { z } from 'zod'
import { request } from '../../api/client.ts'
import { ApiError, unexpectedError } from '../../api/http.ts'
import { queryClient } from '../../api/queryClient.ts'
import { waitForServer } from '../../api/wakeServer.ts'
import { saveTokens, tokensSchema } from '../../api/tokens.ts'

export type Credentials = {
  email: string
  password: string
}

const validationProblemSchema = z.object({
  errors: z.record(z.string(), z.array(z.string())),
})

export async function login(credentials: Credentials): Promise<void> {
  await waitForServer()
  const tokens = await request('POST', '/api/auth/login', {
    body: credentials,
    schema: tokensSchema,
  })
  queryClient.removeQueries()
  saveTokens(tokens)
}

export async function register(credentials: Credentials): Promise<boolean> {
  await waitForServer()
  await request('POST', '/api/auth/register', { body: credentials })
  try {
    await login(credentials)
    return true
  } catch {
    return false
  }
}

export function loginErrorMessages(error: unknown): string[] {
  if (error instanceof ApiError && error.status === 401) {
    return ['Email or password is wrong.']
  }
  return [unexpectedError]
}

export function registerErrorMessages(error: unknown): string[] {
  if (error instanceof ApiError && error.status === 400) {
    const problem = validationProblemSchema.safeParse(error.body)
    if (problem.success) return Object.values(problem.data.errors).flat()
  }
  return [unexpectedError]
}
