import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Link } from '@tanstack/react-router'
import type { Auth } from '../api/session.ts'
import notFoundArt from '../assets/not-found.svg'

type RouterContext = {
  auth: Auth
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  notFoundComponent: () => (
    <main className="page items-center pt-24 text-center">
      <title>Page not found · Boxy</title>
      <img src={notFoundArt} alt="" className="w-full max-w-md" />
      <h1>Page not found</h1>
      <p className="text-boxy-muted text-balance">
        We checked every box. This page isn’t in any of them.
      </p>
      <Link
        to="/home"
        className="bg-boxy-primary hover:bg-boxy-primary-hover mt-2 inline-flex min-h-12 items-center rounded-2xl px-6 font-semibold text-white no-underline"
      >
        My locations
      </Link>
    </main>
  ),
})
