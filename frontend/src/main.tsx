import { RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from '@/components/ui/sonner.tsx'
import { onSessionEnded } from './auth/session.ts'
import './index.css'
import { router } from './router.tsx'
import ServerLoader from './server/ServerLoader.tsx'
import { startWaking } from './server/wakeServer.ts'

onSessionEnded(() => {
  router.navigate({
    to: '/login',
    // Come back to this page after logging in again (session expired)
    search: { sessionEnded: true, redirect: router.state.location.href },
  })
})

// Start waking the server as soon as the app loads
startWaking()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
    <ServerLoader />
    <Toaster />
  </StrictMode>,
)
