import { createFileRoute, redirect } from '@tanstack/react-router'

// Every route in the _authenticated folder needs a session
export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ context, location }) => {
    const hadSession = context.auth.hasSession()
    await context.auth.restore()

    if (!context.auth.hasSession()) {
      throw redirect({
        to: '/login',
        search: {
          redirect: location.href,
          sessionEnded: hadSession || undefined,
        },
      })
    }
  },
})
