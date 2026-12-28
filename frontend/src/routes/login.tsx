import {
  createFileRoute,
  Link,
  redirect,
  useRouter,
} from '@tanstack/react-router'
import { z } from 'zod'
import { login, loginErrorMessages, type Credentials } from '../auth/authApi.ts'
import AuthForm from '../auth/AuthForm.tsx'
import { useCredentialsForm } from '../auth/useCredentialsForm.ts'
import DemoAccountBanner from '../auth/DemoAccountBanner.tsx'
import { safeRedirect } from '../auth/safeRedirect.ts'

export const Route = createFileRoute('/login')({
  validateSearch: z.object({
    sessionEnded: z.boolean().optional().catch(undefined),
    redirect: z.string().optional().catch(undefined),
  }),
  beforeLoad: ({ context }) => {
    if (context.auth.hasSession()) throw redirect({ to: '/' })
  },
  component: LoginPage,
})

function LoginPage() {
  const router = useRouter()
  const search = Route.useSearch()
  const form = useCredentialsForm()

  const submit = async (credentials: Credentials) => {
    await login(credentials)
    router.history.push(safeRedirect(search.redirect))
  }

  return (
    <main>
      {/* reset fills both fields and clears their errors */}
      <DemoAccountBanner onAutofill={(demo) => form.reset(demo)} />
      <h1>Log in</h1>
      {search.sessionEnded && (
        <p role="status">Your session has ended. Log in again.</p>
      )}
      <AuthForm
        form={form}
        submitLabel="Log in"
        passwordAutoComplete="current-password"
        onSubmit={submit}
        errorMessages={loginErrorMessages}
      />
      <p>
        <Link to="/register">Create an account</Link>
      </p>
    </main>
  )
}
