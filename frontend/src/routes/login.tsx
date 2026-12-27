import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  return (
    <main>
      <h1>Log in</h1>
      <p>Placeholder</p>
    </main>
  )
}
