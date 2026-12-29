import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from '@/components/ui/sonner.tsx'
import { queryClient } from './api/queryClient.ts'
import { onSessionEnded } from './api/session.ts'
import './index.css'
import { router } from './router.tsx'
import ServerLoader from './components/ServerLoader.tsx'
import { startWaking } from './api/wakeServer.ts'

onSessionEnded(() => {
  router.navigate({
    to: '/login',
    // Come back to this page after logging in again (session expired)
    search: { sessionEnded: true, redirect: router.state.location.href },
  })
})

document.querySelector('title')?.remove()

// Start waking the server as soon as the app loads
startWaking()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
    <ServerLoader />
    <Toaster
      position="top-center"
      offset={{ top: 64 }}
      mobileOffset={{ top: 64 }}
    />
  </StrictMode>,
)
