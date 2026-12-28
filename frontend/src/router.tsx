import { createRouter } from '@tanstack/react-router'
import { queryClient } from './api/queryClient.ts'
import { auth } from './api/session.ts'
import { routeTree } from './routeTree.gen.ts'

export const router = createRouter({
  routeTree,
  context: { auth, queryClient },
  defaultPreloadStaleTime: 0,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
