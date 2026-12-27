import { createRouter } from '@tanstack/react-router'
// Generated from the files in src/routes by the router plugin in vite.config.ts
import { routeTree } from './routeTree.gen.ts'

export const router = createRouter({ routeTree })

// Gives links and navigation type checking against the routes
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
