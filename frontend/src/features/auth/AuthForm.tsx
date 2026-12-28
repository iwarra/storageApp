import type { UseFormReturn } from 'react-hook-form'
import type { Credentials } from './api.ts'

type AuthFormProps = {
  form: UseFormReturn<Credentials>
  submitLabel: string
  // Tells password managers whether to fill in or suggest a password
  passwordAutoComplete: 'current-password' | 'new-password'
  onSubmit: (credentials: Credentials) => void
  isPending: boolean
  serverErrors: string[]
}

function AuthForm({
  form,
  submitLabel,
  passwordAutoComplete,
  onSubmit,
  isPending,
  serverErrors,
}: AuthFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form

  return (
    <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        autoComplete="username"
        spellCheck={false}
        required
        aria-invalid={!!errors.email}
        aria-describedby={errors.email && 'email-error'}
        {...register('email')}
      />
      {errors.email && (
        <p id="email-error" role="alert">
          {errors.email.message}
        </p>
      )}

      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        autoComplete={passwordAutoComplete}
        required
        aria-invalid={!!errors.password}
        aria-describedby={errors.password && 'password-error'}
        {...register('password')}
      />
      {errors.password && (
        <p id="password-error" role="alert">
          {errors.password.message}
        </p>
      )}

      {serverErrors.length > 0 && (
        <ul role="alert">
          {serverErrors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      <button type="submit" disabled={isPending}>
        {submitLabel}
      </button>
    </form>
  )
}

export default AuthForm
