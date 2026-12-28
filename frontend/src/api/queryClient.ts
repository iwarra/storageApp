import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './http.ts'

function isTemporary(error: Error) {
  return (
    error instanceof TypeError ||
    (error instanceof ApiError && error.status >= 500)
  )
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => isTemporary(error) && failureCount < 2,
    },
  },
})
