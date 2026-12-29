import { useMutation } from '@tanstack/react-query'
import {
  createFileRoute,
  Link,
  redirect,
  useRouter,
} from '@tanstack/react-router'
import { z } from 'zod'
import { loginErrorMessages, type Credentials } from '../features/auth/api.ts'
import AuthForm from '../features/auth/AuthForm.tsx'
import { loginMutation } from '../features/auth/mutations.ts'
import { useCredentialsForm } from '../features/auth/useCredentialsForm.ts'
import DemoAccountBanner from '../features/auth/DemoAccountBanner.tsx'
import { safeRedirect } from '../features/auth/safeRedirect.ts'

export const Route = createFileRoute('/login')({
  validateSearch: z.object({
    sessionEnded: z.boolean().optional().catch(undefined),
    redirect: z.string().optional().catch(undefined),
  }),
  beforeLoad: ({ context }) => {
    if (context.auth.hasSession()) throw redirect({ to: '/home' })
  },
  component: LoginPage,
})

function LoginPage() {
  const router = useRouter()
  const search = Route.useSearch()
  const form = useCredentialsForm()

  const { mutate, isPending, isSuccess, error } = useMutation(loginMutation())

  const submit = (credentials: Credentials) => {
    mutate(credentials, {
      onSuccess: () => router.history.push(safeRedirect(search.redirect)),
    })
  }

  return (
    <main className="page max-w-124 pt-16">
      <title>Log in · Boxy</title>
      <h1>Log in</h1>
      {search.sessionEnded && (
        <p role="status">Your session has ended. Log in again.</p>
      )}
      {/* reset fills both fields and clears their errors */}
      <DemoAccountBanner onAutofill={(demo) => form.reset(demo)} />
      <AuthForm
        form={form}
        submitLabel="Log in"
        passwordAutoComplete="current-password"
        onSubmit={submit}
        isPending={isPending || isSuccess}
        serverErrors={error ? loginErrorMessages(error) : []}
      />
      <p>
        <Link to="/register">Create an account</Link>
      </p>
    </main>
  )
}
