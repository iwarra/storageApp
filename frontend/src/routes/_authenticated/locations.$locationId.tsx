import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import {
  createFileRoute,
  Link,
  notFound,
  useNavigate,
} from '@tanstack/react-router'
import { Package } from 'lucide-react'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button.tsx'
import Dialog, { AddDialog } from '../../components/Dialog.tsx'
import { ApiError, unexpectedError } from '../../api/http.ts'
import { descriptionSchema } from '../../features/boxes/api.ts'
import { createBoxMutation } from '../../features/boxes/mutations.ts'
import LocationForm from '../../features/locations/LocationForm.tsx'
import { icons } from '../../features/locations/icons.ts'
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
      await context.queryClient.query({
        ...locationQuery(params.locationId),
        staleTime: 'static',
      })
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound()
      throw error
    }
  },
  component: LocationPage,
  notFoundComponent: () => (
    <main className="page">
      <title>Location not found · Boxy</title>
      <h1>Location not found</h1>
      <Link to="/home">My locations</Link>
    </main>
  ),
})

const newBoxSchema = z.object({ description: descriptionSchema })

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
        maxLength={500}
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
  const editDialog = useRef<HTMLDialogElement>(null)
  const confirmDialog = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  const {
    mutate: deleteLocation,
    isPending: isDeleting,
    isSuccess: isDeleted,
    error: deleteError,
  } = useMutation(
    deleteLocationMutation(locationId, () => navigate({ to: '/home' })),
  )

  const edit = () => {
    setIsEditing(true)
    editDialog.current?.showModal()
  }
  const closeEdit = () => editDialog.current?.close()

  return (
    <main className="page">
      <title>{`${location.name} · Boxy`}</title>
      <h1>{location.name}</h1>
      {location.description && <p>{location.description}</p>}

      <div className="flex gap-2">
        <Button variant="outline" onClick={edit}>
          Edit
        </Button>
        <Button
          variant="destructive"
          disabled={isDeleting || isDeleted}
          onClick={() => confirmDialog.current?.showModal()}
        >
          Delete
        </Button>
      </div>
      {deleteError && <p role="alert">{unexpectedError}</p>}

      <h2 className="mt-6">Boxes</h2>
      <AddDialog label="Add box" title="New box">
        {(close) => <NewBoxForm locationId={locationId} onClose={close} />}
      </AddDialog>
      {location.boxes.length === 0 ? (
        <p>No boxes yet.</p>
      ) : (
        <ul role="list" className="flex flex-col gap-3">
          {location.boxes.map(({ code, description, itemCount }, index) => (
            <li key={code}>
              <Link
                to="/boxes/$code"
                params={{ code }}
                className="card flex items-center gap-4 no-underline"
              >
                <Package
                  strokeWidth={1.5}
                  aria-hidden
                  className={`size-11 shrink-0 ${icons[index % icons.length].color}`}
                />
                <span className="min-w-0 wrap-break-word">
                  <span className="block font-bold">{description || code}</span>
                  <span className="text-muted-foreground block">
                    {description && `${code} · `}
                    {itemCount === 0
                      ? 'Empty'
                      : `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        ref={editDialog}
        title={`Edit ${location.name}`}
        onClose={() => setIsEditing(false)}
      >
        {isEditing && (
          <LocationForm
            location={location}
            mutation={updateLocationMutation(locationId)}
            submitLabel="Save"
            onSaved={closeEdit}
            onCancel={closeEdit}
          />
        )}
      </Dialog>

      <Dialog ref={confirmDialog} title={`Delete ${location.name}?`}>
        <p>
          {location.boxes.length > 0
            ? "Its boxes and their items are deleted too. This can't be undone."
            : "This can't be undone."}
        </p>
        <form method="dialog" className="mt-4 flex justify-end gap-2">
          <Button type="submit" variant="outline">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="destructive"
            onClick={() => deleteLocation()}
          >
            Delete
          </Button>
        </form>
      </Dialog>
    </main>
  )
}
