import { z } from 'zod'
import { getAccessToken } from './tokens.ts'

const apiUrl = import.meta.env.VITE_API_URL

if (!apiUrl) {
  throw new Error(
    'VITE_API_URL is not set. Add it to frontend/.env.local or to the prod environment.',
  )
}

export const unexpectedError = 'Something went wrong. Try again.'

export class ApiError extends Error {
  status: number
  body: unknown

  constructor(path: string, status: number, body: unknown) {
    super(`${path} responded with ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type RequestOptions<T> = {
  body?: unknown
  signal?: AbortSignal
  schema?: z.ZodType<T>
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return undefined

  const isJson = response.headers.get('Content-Type')?.includes('json')
  return isJson ? JSON.parse(text) : text
}

export async function send<T = unknown>(
  method: Method,
  path: string,
  { body, signal, schema }: RequestOptions<T> = {},
): Promise<T> {
  const headers = new Headers()

  const accessToken = getAccessToken()
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)
  if (body !== undefined) headers.set('Content-Type', 'application/json')

  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })

  const responseBody = await readBody(response)

  if (!response.ok) {
    throw new ApiError(path, response.status, responseBody)
  }

  return schema ? schema.parse(responseBody) : (responseBody as T)
}
