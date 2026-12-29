import { zodResolver } from '@hookform/resolvers/zod'
import {
  useMutation,
  useQueries,
  useSuspenseQuery,
  type UseMutationOptions,
} from '@tanstack/react-query'
import {
  createFileRoute,
  Link,
  notFound,
  useNavigate,
} from '@tanstack/react-router'
import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { ClipboardCheck, FolderHeart, SquareList } from 'lucide-react'
import { Button } from '@/components/ui/button.tsx'
import Dialog, { AddDialog } from '../../components/Dialog.tsx'
import { ApiError, unexpectedError } from '../../api/http.ts'
import {
  descriptionSchema,
  boxUrl,
  type Box,
  type Item,
  type SaveItem,
} from '../../features/boxes/api.ts'
import {
  createItemMutation,
  deleteBoxMutation,
  deleteItemMutation,
  moveItemMutation,
  updateBoxMutation,
  updateItemMutation,
} from '../../features/boxes/mutations.ts'
import { boxQuery } from '../../features/boxes/queries.ts'
import {
  locationQuery,
  locationsQuery,
} from '../../features/locations/queries.ts'

export const Route = createFileRoute('/_authenticated/boxes/$code')({
  loader: async ({ context, params }) => {
    try {
      await Promise.all([
        context.queryClient.query({
          ...boxQuery(params.code),
          staleTime: 'static',
        }),
        context.queryClient.query({ ...locationsQuery(), staleTime: 'static' }),
      ])
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound()
      throw error
    }
  },
  component: BoxPage,
  notFoundComponent: () => (
    <main className="page">
      <title>Box not found · Boxy</title>
      <h1>Box not found</h1>
      <Link to="/home">My locations</Link>
    </main>
  ),
})

const editBoxSchema = z.object({ description: descriptionSchema })

function EditBoxForm({ box, onClose }: { box: Box; onClose: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editBoxSchema),
    defaultValues: { description: box.description ?? '' },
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
        Save
      </button>
      <button type="button" disabled={isPending} onClick={onClose}>
        Cancel
      </button>
    </form>
  )
}

function MoveBoxForm({ box, onClose }: { box: Box; onClose: () => void }) {
  const { data: locations } = useSuspenseQuery(locationsQuery())
  const { mutate, isPending, error } = useMutation(updateBoxMutation(box.code))
  const targets = locations.filter(({ id }) => id !== box.locationId)

  return (
    <form
      className="form"
      action={(data) =>
        mutate(
          {
            description: box.description,
            locationId: Number(data.get('locationId')),
          },
          { onSuccess: onClose },
        )
      }
    >
      {targets.length === 0 ? (
        <p>There's no other location to move it to.</p>
      ) : (
        <>
          <label htmlFor="box-location">Location</label>
          <select id="box-location" name="locationId">
            {targets.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </>
      )}

      {error && <p role="alert">{unexpectedError}</p>}
      <button type="submit" disabled={isPending || targets.length === 0}>
        Move
      </button>
      <button type="button" disabled={isPending} onClick={onClose}>
        Cancel
      </button>
    </form>
  )
}

const itemFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a name.')
    .max(80, 'Use at most 80 characters.'),
  description: descriptionSchema,
  quantity: z.int32('Enter a whole number.').min(1, 'Use at least 1.'),
})

function ItemForm<TData>({
  item,
  mutation,
  submitLabel,
  onClose,
}: {
  item?: Item
  mutation: UseMutationOptions<TData, Error, SaveItem>
  submitLabel: string
  onClose: () => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      name: item?.name ?? '',
      description: item?.description ?? '',
      quantity: item?.quantity ?? 1,
    },
  })
  const { mutate, isPending, error } = useMutation(mutation)

  const save = (values: SaveItem) => {
    mutate(values, { onSuccess: onClose })
  }

  return (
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
        maxLength={80}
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
        maxLength={500}
        {...register('description')}
      />
      {errors.description && (
        <p id="item-description-error" role="alert">
          {errors.description.message}
        </p>
      )}

      {error && <p role="alert">{unexpectedError}</p>}
      <button type="submit" disabled={isPending}>
        {submitLabel}
      </button>
      <button type="button" disabled={isPending} onClick={onClose}>
        Cancel
      </button>
    </form>
  )
}

function MoveItemForm({
  code,
  item,
  onClose,
}: {
  code: string
  item: Item
  onClose: () => void
}) {
  const { data: locations } = useSuspenseQuery(locationsQuery())
  const details = useQueries({
    queries: locations.map(({ id }) => locationQuery(id)),
  })
  const { mutate, isPending, error } = useMutation(moveItemMutation(item.id))

  const targets = details.flatMap(({ data }) => {
    const boxes = data?.boxes.filter((box) => box.code !== code) ?? []
    return data && boxes.length > 0 ? [{ ...data, boxes }] : []
  })
  const isLoading = details.some((query) => query.isPending)
  const loadFailed = details.some((query) => query.isError)

  return (
    <form
      className="form"
      action={(data) =>
        mutate(String(data.get('boxCode')), { onSuccess: onClose })
      }
    >
      {isLoading ? (
        <p>Loading boxes…</p>
      ) : targets.length === 0 ? (
        !loadFailed && <p>There's no other box to move it to.</p>
      ) : (
        <>
          <label htmlFor="item-box">Box</label>
          <select id="item-box" name="boxCode">
            {targets.map((location) => (
              <optgroup key={location.id} label={location.name}>
                {location.boxes.map((box) => (
                  <option key={box.code} value={box.code}>
                    {box.description
                      ? `${box.code}, ${box.description.slice(0, 40)}`
                      : box.code}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </>
      )}

      {(error || loadFailed) && <p role="alert">{unexpectedError}</p>}
      <button type="submit" disabled={isPending || targets.length === 0}>
        Move
      </button>
      <button type="button" disabled={isPending} onClick={onClose}>
        Cancel
      </button>
    </form>
  )
}

function DeleteItemForm({
  code,
  item,
  onClose,
}: {
  code: string
  item: Item
  onClose: () => void
}) {
  const { mutate, isPending, error } = useMutation(
    deleteItemMutation(code, item.id),
  )

  return (
    <>
      <p>This can't be undone.</p>
      {error && <p role="alert">{unexpectedError}</p>}
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="outline" disabled={isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="destructive"
          disabled={isPending}
          onClick={() => mutate(undefined, { onSuccess: onClose })}
        >
          Delete
        </Button>
      </div>
    </>
  )
}

type ItemAction = { type: 'edit' | 'move' | 'delete'; item: Item }

function actionTitle(action: ItemAction) {
  switch (action.type) {
    case 'edit':
      return `Edit ${action.item.name}`
    case 'move':
      return `Move ${action.item.name}`
    case 'delete':
      return `Delete ${action.item.name}?`
  }
}

const itemIcons = [
  { Icon: SquareList, color: 'text-indigo-600 dark:text-indigo-300' },
  { Icon: FolderHeart, color: 'text-rose-600 dark:text-rose-300' },
  { Icon: ClipboardCheck, color: 'text-emerald-700 dark:text-emerald-300' },
]

function Items({ code, items }: { code: string; items: Item[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [action, setAction] = useState<ItemAction>()

  useEffect(() => {
    if (action) dialog.current?.showModal()
  }, [action])

  const close = () => dialog.current?.close()

  const idsByAge = items.map(({ id }) => id).sort((a, b) => a - b)

  return (
    <>
      <h2 className="mt-6">Items</h2>
      <AddDialog label="Add item" title="Add item">
        {(close) => (
          <ItemForm
            mutation={createItemMutation(code)}
            submitLabel="Add"
            onClose={close}
          />
        )}
      </AddDialog>
      {items.length === 0 ? (
        <p>No items yet.</p>
      ) : (
        <ul role="list" className="flex flex-col gap-3">
          {items.map((item) => {
            const { Icon, color } =
              itemIcons[idsByAge.indexOf(item.id) % itemIcons.length]

            return (
              <li key={item.id} className="card">
                <div className="flex items-center gap-4">
                  <Icon
                    aria-hidden
                    strokeWidth={1.5}
                    className={`size-11 shrink-0 ${color}`}
                  />
                  <div className="min-w-0">
                    <span className="font-bold">
                      {item.name} × {item.quantity}
                    </span>
                    {item.description && (
                      <p className="text-muted-foreground">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    aria-label={`Edit ${item.name}`}
                    onClick={() => setAction({ type: 'edit', item })}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    aria-label={`Move ${item.name}`}
                    onClick={() => setAction({ type: 'move', item })}
                  >
                    Move
                  </Button>
                  <Button
                    variant="destructive"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => setAction({ type: 'delete', item })}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Dialog
        ref={dialog}
        title={action ? actionTitle(action) : ''}
        onClose={() => setAction(undefined)}
      >
        {action?.type === 'edit' && (
          <ItemForm
            item={action.item}
            mutation={updateItemMutation(code, action.item.id)}
            submitLabel="Save"
            onClose={close}
          />
        )}
        {action?.type === 'move' && (
          <MoveItemForm code={code} item={action.item} onClose={close} />
        )}
        {action?.type === 'delete' && (
          <DeleteItemForm code={code} item={action.item} onClose={close} />
        )}
      </Dialog>
    </>
  )
}

function BoxPage() {
  const { code } = Route.useParams()
  const { data: box } = useSuspenseQuery(boxQuery(code))
  const [action, setAction] = useState<'edit' | 'move'>()
  const actionDialog = useRef<HTMLDialogElement>(null)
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

  const open = (next: 'edit' | 'move') => {
    setAction(next)
    actionDialog.current?.showModal()
  }
  const close = () => actionDialog.current?.close()

  return (
    <main className="page">
      <title>{`Box ${box.code} · Boxy`}</title>
      <h1 className="font-mono font-bold tracking-widest">{box.code}</h1>
      {box.description && <p>{box.description}</p>}
      <QRCodeSVG
        value={boxUrl(box.code)}
        title={`QR code for box ${box.code}`}
        size={160}
        marginSize={4}
        className="shrink-0 rounded-2xl shadow-sm"
      />
      <Link
        to="/boxes/$code/label"
        params={{ code }}
        className="-my-2.75 self-start py-2.75"
      >
        Print label
      </Link>

      <div className="flex gap-2">
        <Button variant="outline" onClick={() => open('edit')}>
          Edit
        </Button>
        <Button variant="outline" onClick={() => open('move')}>
          Move
        </Button>
        <Button
          variant="destructive"
          disabled={isDeleting}
          onClick={() => confirmDialog.current?.showModal()}
        >
          Delete
        </Button>
      </div>
      {deleteError && <p role="alert">{unexpectedError}</p>}

      <Items code={code} items={box.items} />

      <Dialog
        ref={actionDialog}
        title={`${action === 'move' ? 'Move' : 'Edit'} box ${box.code}`}
        onClose={() => setAction(undefined)}
      >
        {action === 'edit' && <EditBoxForm box={box} onClose={close} />}
        {action === 'move' && <MoveBoxForm box={box} onClose={close} />}
      </Dialog>

      <Dialog ref={confirmDialog} title={`Delete box ${box.code}?`}>
        <p>
          {box.items.length > 0
            ? "Its items are deleted too. This can't be undone."
            : "This can't be undone."}
        </p>
        <form method="dialog" className="mt-4 flex justify-end gap-2">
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
