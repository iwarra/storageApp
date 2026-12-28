import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import {
  createFileRoute,
  Link,
  notFound,
  useNavigate,
} from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button, buttonVariants } from '@/components/ui/button.tsx'
import Dialog, { AddDialog } from '../../components/Dialog.tsx'
import { ApiError, unexpectedError } from '../../api/http.ts'
import { boxDescriptionSchema } from '../../features/boxes/api.ts'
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
    <main className="page">
      <h1>Location not found</h1>
      <Link to="/home">My locations</Link>
    </main>
  ),
})

const newBoxSchema = z.object({ description: boxDescriptionSchema })

function NewBoxForm({
  locationId,
  onClose,
}: {
  locationId: number
  onClose: () => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(newBoxSchema),
    defaultValues: { description: '' },
  })
  const { mutate, isPending, error } = useMutation(
    createBoxMutation(locationId),
  )

  const submit = handleSubmit((box) => {
    mutate(box, { onSuccess: onClose })
  })

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label htmlFor="box-description">Description (optional)</label>
      <textarea
        id="box-description"
        aria-invalid={!!errors.description}
        aria-describedby={errors.description && 'box-description-error'}
        {...register('description')}
      />
      {errors.description && (
        <p id="box-description-error" role="alert">
          {errors.description.message}
        </p>
      )}

      {error && <p role="alert">{unexpectedError}</p>}
      <button type="submit" disabled={isPending}>
        Add box
      </button>
      <button type="button" disabled={isPending} onClick={onClose}>
        Cancel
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
    isSuccess: isDeleted,
    error: deleteError,
  } = useMutation(deleteLocationMutation(locationId))

  const remove = () => {
    deleteLocation(undefined, { onSuccess: () => navigate({ to: '/home' }) })
  }

  return (
    <main className="page">
      <h1>{location.name}</h1>
      {location.description && <p>{location.description}</p>}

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
            Edit
          </Button>
          <Button
            variant="destructive"
            disabled={isDeleting || isDeleted}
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

      {!isEditing && (
        <>
          <h2 className="mt-6">Boxes</h2>
          <Link
            to="/locations/$locationId"
            params={{ locationId }}
            search={{ add: true }}
            className={buttonVariants()}
          >
            <Plus aria-hidden />
            Add box
          </Link>
          {location.boxes.length === 0 ? (
            <p>No boxes yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {location.boxes.map(({ code, description }) => (
                <li key={code}>
                  <Link
                    to="/boxes/$code"
                    params={{ code }}
                    className="card flex flex-col items-start gap-3 no-underline"
                  >
                    <code>{code}</code>
                    {description && <span>{description}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <AddDialog title="New box">
        {(close) => <NewBoxForm locationId={locationId} onClose={close} />}
      </AddDialog>

      <Dialog ref={confirmDialog} title={`Delete ${location.name}?`}>
        <p>Its boxes and their items are deleted too. This can't be undone.</p>
        <form method="dialog" className="mt-4 flex justify-end gap-2">
          <Button type="submit" variant="outline">
            Cancel
          </Button>
          <Button type="submit" variant="destructive" onClick={remove}>
            Delete
          </Button>
        </form>
      </Dialog>
    </main>
  )
}
