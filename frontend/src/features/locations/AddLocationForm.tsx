import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ApiError, unexpectedError } from '../../api/http.ts'
import { createLocationMutation } from './mutations.ts'

const newLocationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a name.')
    .max(100, 'Use at most 100 characters.'),
  address: z
    .string()
    .trim()
    .max(200, 'Use at most 200 characters.')
    .transform((address) => address || null),
})

function errorMessage(error: Error) {
  return error instanceof ApiError && error.status === 409
    ? 'You already have a location with that name.'
    : unexpectedError
}

function AddLocationForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(newLocationSchema) })
  const { mutate, isPending, error } = useMutation(createLocationMutation())

  const submit = handleSubmit((location) => {
    mutate(location, { onSuccess: () => reset() })
  })

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label htmlFor="name">Name</label>
      <input
        id="name"
        aria-invalid={!!errors.name}
        aria-describedby={errors.name && 'name-error'}
        {...register('name')}
      />
      {errors.name && (
        <p id="name-error" role="alert">
          {errors.name.message}
        </p>
      )}

      <label htmlFor="address">Address (optional)</label>
      <input
        id="address"
        aria-invalid={!!errors.address}
        aria-describedby={errors.address && 'address-error'}
        {...register('address')}
      />
      {errors.address && (
        <p id="address-error" role="alert">
          {errors.address.message}
        </p>
      )}

      {error && <p role="alert">{errorMessage(error)}</p>}
      <button type="submit" disabled={isPending}>
        Add location
      </button>
    </form>
  )
}

export default AddLocationForm
