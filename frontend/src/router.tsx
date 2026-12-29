import { createRouter, Link } from '@tanstack/react-router'
import { queryClient } from './api/queryClient.ts'
import { auth } from './api/session.ts'
import { routeTree } from './routeTree.gen.ts'

export const router = createRouter({
  routeTree,
  context: { auth, queryClient },
  defaultPreloadStaleTime: 0,
  defaultErrorComponent: () => (
    <main className="page">
      <title>Something went wrong · Boxy</title>
      <h1>Something went wrong</h1>
      <p role="alert">Try again later.</p>
      <Link to="/home">My locations</Link>
    </main>
  ),
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
