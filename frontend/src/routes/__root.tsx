import { createRootRouteWithContext } from '@tanstack/react-router'
import type { Auth } from '../auth/session.ts'

type RouterContext = {
  auth: Auth
}

// Every page is rendered inside this route
export const Route = createRootRouteWithContext<RouterContext>()()
