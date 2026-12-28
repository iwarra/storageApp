import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext } from '@tanstack/react-router'
import type { Auth } from '../api/session.ts'

type RouterContext = {
  auth: Auth
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()()
