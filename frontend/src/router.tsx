import { createRouter } from '@tanstack/react-router'
import { auth } from './auth/session.ts'
import { routeTree } from './routeTree.gen.ts'

export const router = createRouter({ routeTree, context: { auth } })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
