import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import {
  createFileRoute,
  Link,
  notFound,
  useNavigate,
} from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button.tsx'
import { ApiError, unexpectedError } from '../../api/http.ts'
import { boxNameSchema, type Box } from '../../features/boxes/api.ts'
import {
  deleteBoxMutation,
  updateBoxMutation,
} from '../../features/boxes/mutations.ts'
import { boxQuery } from '../../features/boxes/queries.ts'
import { locationsQuery } from '../../features/locations/queries.ts'

export const Route = createFileRoute('/_authenticated/boxes/$code')({
  loader: async ({ context, params }) => {
    try {
      await Promise.all([
        context.queryClient.ensureQueryData(boxQuery(params.code)),
        context.queryClient.ensureQueryData(locationsQuery()),
      ])
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound()
      throw error
    }
  },
  component: BoxPage,
  notFoundComponent: () => (
    <main>
      <h1>Box not found</h1>
      <Link to="/">My locations</Link>
    </main>
  ),
})

const editBoxSchema = z.object({
  name: boxNameSchema,
  locationId: z.number(),
})

function EditBoxForm({ box, onClose }: { box: Box; onClose: () => void }) {
  const { data: locations } = useSuspenseQuery(locationsQuery())
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editBoxSchema),
    defaultValues: { name: box.name, locationId: box.locationId },
  })
  const { mutate, isPending, error } = useMutation(updateBoxMutation(box.code))

  const submit = handleSubmit((values) => {
    mutate(values, { onSuccess: onClose })
  })

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label htmlFor="box-name">Name</label>
      <input
        id="box-name"
        autoFocus
        aria-invalid={!!errors.name}
        aria-describedby={errors.name && 'box-name-error'}
        {...register('name')}
      />
      {errors.name && (
        <p id="box-name-error" role="alert">
          {errors.name.message}
        </p>
      )}

      <label htmlFor="box-location">Location</label>
      <select
        id="box-location"
        {...register('locationId', { valueAsNumber: true })}
      >
        {locations.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>

      {error && <p role="alert">{unexpectedError}</p>}
      <button type="submit" disabled={isPending}>
        Save
      </button>
      <button type="button" onClick={onClose}>
        Cancel
      </button>
    </form>
  )
}

function BoxPage() {
  const { code } = Route.useParams()
  const { data: box } = useSuspenseQuery(boxQuery(code))
  const [isEditing, setIsEditing] = useState(false)
  const navigate = useNavigate()
  const {
    mutate: deleteBox,
    isPending: isDeleting,
    error: deleteError,
  } = useMutation(
    deleteBoxMutation(code, () =>
      navigate({
        to: '/locations/$locationId',
        params: { locationId: box.locationId },
      }),
    ),
  )

  return (
    <main className="flex flex-col items-center gap-4 pb-8">
      <Link to="/locations/$locationId" params={{ locationId: box.locationId }}>
        {box.locationName}
      </Link>
      <h1>{box.name}</h1>
      <p className="font-mono text-6xl font-bold tracking-widest">{box.code}</p>

      {isEditing ? (
        <EditBoxForm box={box} onClose={() => setIsEditing(false)} />
      ) : (
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsEditing(true)}>
            Edit or move
          </Button>
          <Button
            variant="destructive"
            disabled={isDeleting}
            onClick={() => deleteBox()}
          >
            Delete
          </Button>
        </div>
      )}
      {deleteError && <p role="alert">{unexpectedError}</p>}
    </main>
  )
}
