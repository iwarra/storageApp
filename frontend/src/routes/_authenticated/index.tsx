import { createFileRoute, useNavigate } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/')({
  component: HomePage,
})

function HomePage() {
  const { auth } = Route.useRouteContext()
  const navigate = useNavigate()

  const logout = async () => {
    auth.logout()
    await navigate({ to: '/login' })
  }

  return (
    <main>
      <h1>Home</h1>
      <p>Placeholder</p>
      <button type="button" onClick={logout}>
        Log out
      </button>
    </main>
  )
}
