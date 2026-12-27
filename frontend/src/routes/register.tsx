import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/register')({
  component: RegisterPage,
})

function RegisterPage() {
  return (
    <main>
      <h1>Register</h1>
      <p>Placeholder</p>
    </main>
  )
}
