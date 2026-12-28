import { createRootRouteWithContext } from '@tanstack/react-router'
import type { Auth } from '../api/session.ts'

type RouterContext = {
  auth: Auth
}

export const Route = createRootRouteWithContext<RouterContext>()()
