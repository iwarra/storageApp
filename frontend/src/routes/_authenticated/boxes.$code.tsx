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
import Dialog from '../../components/Dialog.tsx'
import { ApiError, unexpectedError } from '../../api/http.ts'
import { boxDescriptionSchema, type Box } from '../../features/boxes/api.ts'
import {
  createItemMutation,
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
  description: boxDescriptionSchema,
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
    defaultValues: {
      description: box.description ?? '',
      locationId: box.locationId,
    },
  })
  const { mutate, isPending, error } = useMutation(updateBoxMutation(box.code))

  const submit = handleSubmit((values) => {
    mutate(values, { onSuccess: onClose })
  })

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label htmlFor="box-description">Description (optional)</label>
      <textarea
        id="box-description"
        autoFocus
        aria-invalid={!!errors.description}
        aria-describedby={errors.description && 'box-description-error'}
        {...register('description')}
      />
      {errors.description && (
        <p id="box-description-error" role="alert">
          {errors.description.message}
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

const newItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a name.')
    .max(100, 'Use at most 100 characters.'),
  description: z
    .string()
    .trim()
    .max(1000, 'Use at most 1000 characters.')
    .transform((description) => description || null),
  quantity: z.int32('Enter a whole number.').min(1, 'Use at least 1.'),
})

function AddItem({ code }: { code: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(newItemSchema),
    defaultValues: { name: '', description: '', quantity: 1 },
  })
  const {
    mutate,
    isPending,
    error,
    reset: resetMutation,
  } = useMutation(createItemMutation(code))

  const save = (item: z.output<typeof newItemSchema>) => {
    mutate(item, { onSuccess: () => dialog.current?.close() })
  }

  const clear = () => {
    resetForm()
    resetMutation()
  }

  return (
    <>
      <Button onClick={() => dialog.current?.showModal()}>Add item</Button>
      <Dialog ref={dialog} title="Add item" onClose={clear}>
        <form
          className="form"
          onSubmit={(event) => handleSubmit(save)(event)}
          noValidate
        >
          <label htmlFor="item-name">Name</label>
          <input
            id="item-name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name && 'item-name-error'}
            {...register('name')}
          />
          {errors.name && (
            <p id="item-name-error" role="alert">
              {errors.name.message}
            </p>
          )}

          <label htmlFor="item-quantity">Quantity</label>
          <input
            id="item-quantity"
            type="number"
            min={1}
            aria-invalid={!!errors.quantity}
            aria-describedby={errors.quantity && 'item-quantity-error'}
            {...register('quantity', { valueAsNumber: true })}
          />
          {errors.quantity && (
            <p id="item-quantity-error" role="alert">
              {errors.quantity.message}
            </p>
          )}

          <label htmlFor="item-description">Description (optional)</label>
          <textarea
            id="item-description"
            aria-invalid={!!errors.description}
            aria-describedby={errors.description && 'item-description-error'}
            {...register('description')}
          />
          {errors.description && (
            <p id="item-description-error" role="alert">
              {errors.description.message}
            </p>
          )}

          {error && <p role="alert">{unexpectedError}</p>}
          <button type="submit" disabled={isPending}>
            Add
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
        </form>
      </Dialog>
    </>
  )
}

function BoxPage() {
  const { code } = Route.useParams()
  const { data: box } = useSuspenseQuery(boxQuery(code))
  const [isEditing, setIsEditing] = useState(false)
  const confirmDialog = useRef<HTMLDialogElement>(null)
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
      <h1 className="font-mono font-bold tracking-widest">{box.code}</h1>
      {box.description && <p>{box.description}</p>}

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
            onClick={() =>
              box.items.length > 0
                ? confirmDialog.current?.showModal()
                : deleteBox()
            }
          >
            Delete
          </Button>
        </div>
      )}
      {deleteError && <p role="alert">{unexpectedError}</p>}

      {!isEditing && (
        <>
          <h2>Items</h2>
          {box.items.length === 0 ? (
            <p>No items yet.</p>
          ) : (
            <ul>
              {box.items.map(({ id, name, description, quantity }) => (
                <li key={id}>
                  {name} × {quantity}
                  {description && (
                    <p className="text-muted-foreground">{description}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <AddItem code={code} />
        </>
      )}

      <Dialog ref={confirmDialog} title={`Delete box ${box.code}?`}>
        <p>Its items are deleted too. This can't be undone.</p>
        <form method="dialog" className="mt-4 flex justify-center gap-2">
          <Button type="submit" variant="outline">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="destructive"
            onClick={() => deleteBox()}
          >
            Delete
          </Button>
        </form>
      </Dialog>
    </main>
  )
}
