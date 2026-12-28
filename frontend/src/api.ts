import { refreshSession } from './auth/session.ts'
import { ApiError, send, type Method, type RequestOptions } from './http.ts'

const pathsWithoutRefresh = ['/api/auth/login', '/api/auth/refresh']

export async function request<T = unknown>(
  method: Method,
  path: string,
  options?: RequestOptions<T>,
): Promise<T> {
  try {
    return await send(method, path, options)
  } catch (error) {
    const canRefresh =
      error instanceof ApiError &&
      error.status === 401 &&
      !pathsWithoutRefresh.includes(path)

    if (!canRefresh || !(await refreshSession())) throw error
    return send(method, path, options)
  }
}
