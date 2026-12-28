import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, type UseMutationOptions } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ApiError, unexpectedError } from '../../api/http.ts'
import type { Location, SaveLocation } from './api.ts'

const locationFormSchema = z.object({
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

type LocationFormProps<TData> = {
  location?: Location
  mutation: UseMutationOptions<TData, Error, SaveLocation>
  submitLabel: string
  onSaved?: () => void
  onCancel?: () => void
}

function LocationForm<TData>({
  location,
  mutation,
  submitLabel,
  onSaved,
  onCancel,
}: LocationFormProps<TData>) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(locationFormSchema),
    defaultValues: {
      name: location?.name ?? '',
      address: location?.address ?? '',
    },
  })
  const { mutate, isPending, error } = useMutation(mutation)

  const submit = handleSubmit((values) => {
    mutate(values, {
      onSuccess: () => {
        reset()
        onSaved?.()
      },
    })
  })

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label htmlFor="location-name">Name</label>
      <input
        id="location-name"
        autoFocus={!!location}
        aria-invalid={!!errors.name}
        aria-describedby={errors.name && 'location-name-error'}
        {...register('name')}
      />
      {errors.name && (
        <p id="location-name-error" role="alert">
          {errors.name.message}
        </p>
      )}

      <label htmlFor="location-address">Address (optional)</label>
      <input
        id="location-address"
        aria-invalid={!!errors.address}
        aria-describedby={errors.address && 'location-address-error'}
        {...register('address')}
      />
      {errors.address && (
        <p id="location-address-error" role="alert">
          {errors.address.message}
        </p>
      )}

      {error && <p role="alert">{errorMessage(error)}</p>}
      <button type="submit" disabled={isPending}>
        {submitLabel}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  )
}

export default LocationForm
