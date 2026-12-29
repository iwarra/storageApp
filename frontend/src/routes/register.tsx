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
import Header from '../components/Header.tsx'
import AuthForm from '../features/auth/AuthForm.tsx'
import { registerMutation } from '../features/auth/mutations.ts'
import {
  newCredentialsSchema,
  useCredentialsForm,
} from '../features/auth/useCredentialsForm.ts'
import { toast } from 'sonner'

export const Route = createFileRoute('/register')({
  beforeLoad: ({ context }) => {
    if (context.auth.hasSession()) throw redirect({ to: '/home' })
  },
  component: RegisterPage,
})

function RegisterPage() {
  const navigate = useNavigate()
  const form = useCredentialsForm(newCredentialsSchema)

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
    <>
      <Header
        className="max-w-124"
        start={
          <Link
            to="/"
            className="text-boxy-ink flex min-h-11 items-center gap-3 text-2xl font-bold no-underline"
          >
            <img src="/favicon.svg" alt="" className="size-8" />
            Boxy
          </Link>
        }
      />
      <main className="page max-w-124">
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
    </>
  )
}
