import {
  createFileRoute,
  Link,
  redirect,
  useNavigate,
} from '@tanstack/react-router'
import {
  register,
  registerErrorMessages,
  type Credentials,
} from '../auth/authApi.ts'
import AuthForm from '../auth/AuthForm.tsx'
import { useCredentialsForm } from '../auth/useCredentialsForm.ts'

export const Route = createFileRoute('/register')({
  beforeLoad: ({ context }) => {
    if (context.auth.hasSession()) throw redirect({ to: '/' })
  },
  component: RegisterPage,
})

function RegisterPage() {
  const navigate = useNavigate()
  const form = useCredentialsForm()

  const submit = async (credentials: Credentials) => {
    await register(credentials)
    await navigate({ to: '/' })
  }

  return (
    <main>
      <h1>Register</h1>
      <AuthForm
        form={form}
        submitLabel="Create account"
        passwordAutoComplete="new-password"
        onSubmit={submit}
        errorMessages={registerErrorMessages}
      />
      <p>
        <Link to="/login">I already have an account</Link>
      </p>
    </main>
  )
}
