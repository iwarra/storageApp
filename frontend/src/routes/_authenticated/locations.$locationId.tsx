import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import {
  createFileRoute,
  Link,
  notFound,
  useNavigate,
} from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button.tsx'
import { ApiError, unexpectedError } from '../../api/http.ts'
import { boxNameSchema } from '../../features/boxes/api.ts'
import { createBoxMutation } from '../../features/boxes/mutations.ts'
import LocationForm from '../../features/locations/LocationForm.tsx'
import {
  deleteLocationMutation,
  updateLocationMutation,
} from '../../features/locations/mutations.ts'
import { locationQuery } from '../../features/locations/queries.ts'

export const Route = createFileRoute('/_authenticated/locations/$locationId')({
  params: {
    parse: ({ locationId }) => ({ locationId: Number(locationId) }),
  },
  loader: async ({ context, params }) => {
    try {
      await context.queryClient.ensureQueryData(
        locationQuery(params.locationId),
      )
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound()
      throw error
    }
  },
  component: LocationPage,
  notFoundComponent: () => (
    <main>
      <h1>Location not found</h1>
      <Link to="/">My locations</Link>
    </main>
  ),
})

const newBoxSchema = z.object({ name: boxNameSchema })

function NewBoxForm({ locationId }: { locationId: number }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(newBoxSchema),
    defaultValues: { name: '' },
  })
  const { mutate, isPending, error } = useMutation(
    createBoxMutation(locationId),
  )

  const submit = handleSubmit((box) => {
    mutate(box, { onSuccess: () => reset() })
  })

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label htmlFor="box-name">New box</label>
      <input
        id="box-name"
        aria-invalid={!!errors.name}
        aria-describedby={errors.name && 'box-name-error'}
        {...register('name')}
      />
      {errors.name && (
        <p id="box-name-error" role="alert">
          {errors.name.message}
        </p>
      )}

      {error && <p role="alert">{unexpectedError}</p>}
      <button type="submit" disabled={isPending}>
        Add box
      </button>
    </form>
  )
}

function LocationPage() {
  const { locationId } = Route.useParams()
  const { data: location } = useSuspenseQuery(locationQuery(locationId))
  const [isEditing, setIsEditing] = useState(false)
  const confirmDialog = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  const {
    mutate: deleteLocation,
    isPending: isDeleting,
    error: deleteError,
  } = useMutation(deleteLocationMutation(locationId))

  const remove = () => {
    deleteLocation(undefined, { onSuccess: () => navigate({ to: '/' }) })
  }

  return (
    <main className="flex flex-col items-center gap-4 pb-8">
      <Link to="/">My locations</Link>
      <h1>{location.name}</h1>
      {location.address && <p>{location.address}</p>}

      {isEditing ? (
        <LocationForm
          location={location}
          mutation={updateLocationMutation(locationId)}
          submitLabel="Save"
          onSaved={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsEditing(true)}>
            Rename
          </Button>
          <Button
            variant="destructive"
            disabled={isDeleting}
            onClick={() =>
              location.boxes.length > 0
                ? confirmDialog.current?.showModal()
                : remove()
            }
          >
            Delete
          </Button>
        </div>
      )}
      {deleteError && <p role="alert">{unexpectedError}</p>}

      <h2>Boxes</h2>
      {location.boxes.length === 0 ? (
        <p>No boxes yet.</p>
      ) : (
        <ul>
          {location.boxes.map(({ code, name }) => (
            <li key={code}>
              <Link to="/boxes/$code" params={{ code }}>
                {name}
              </Link>{' '}
              <code>{code}</code>
            </li>
          ))}
        </ul>
      )}
      <NewBoxForm locationId={locationId} />

      <dialog
        ref={confirmDialog}
        aria-labelledby="confirm-delete-title"
        className="bg-popover text-popover-foreground m-auto max-w-sm overscroll-contain rounded-lg border p-6 backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-black/50"
      >
        <h2 id="confirm-delete-title">Delete {location.name}?</h2>
        <p>Its boxes are deleted too. This can't be undone.</p>
        <form method="dialog" className="mt-4 flex justify-center gap-2">
          <Button type="submit" variant="outline">
            Cancel
          </Button>
          <Button type="submit" variant="destructive" onClick={remove}>
            Delete
          </Button>
        </form>
      </dialog>
    </main>
  )
}
