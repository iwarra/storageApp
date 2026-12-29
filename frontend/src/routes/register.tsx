import { useMutation } from '@tanstack/react-query'
import {
  createFileRoute,
  Link,
  redirect,
  useNavigate,
} from '@tanstack/react-router'
import {
  registerErrorMessages,
  type Credentials,
} from '../features/auth/api.ts'
import AuthForm from '../features/auth/AuthForm.tsx'
import { registerMutation } from '../features/auth/mutations.ts'
import { useCredentialsForm } from '../features/auth/useCredentialsForm.ts'
import { toast } from 'sonner'

export const Route = createFileRoute('/register')({
  beforeLoad: ({ context }) => {
    if (context.auth.hasSession()) throw redirect({ to: '/home' })
  },
  component: RegisterPage,
})

function RegisterPage() {
  const navigate = useNavigate()
  const form = useCredentialsForm()

  const { mutate, isPending, isSuccess, error } =
    useMutation(registerMutation())

  const submit = (credentials: Credentials) => {
    mutate(credentials, {
      onSuccess: (loggedIn) => {
        if (loggedIn) return navigate({ to: '/home' })
        toast.success('Account created. Log in to continue.')
        return navigate({ to: '/login' })
      },
    })
  }

  return (
    <main className="page max-w-124 pt-16">
      <title>Register · Boxy</title>
      <h1>Register</h1>
      <AuthForm
        form={form}
        submitLabel="Create account"
        passwordAutoComplete="new-password"
        onSubmit={submit}
        isPending={isPending || isSuccess}
        serverErrors={error ? registerErrorMessages(error) : []}
      />
      <p>
        <Link to="/login">I already have an account</Link>
      </p>
    </main>
  )
}
