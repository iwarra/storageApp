import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { z } from 'zod'

import { buttonVariants } from '@/components/ui/button.tsx'
import { AddDialog } from '../../components/Dialog.tsx'
import { unexpectedError } from '../../api/http.ts'
import { itemSearchQuery } from '../../features/boxes/queries.ts'
import LocationForm from '../../features/locations/LocationForm.tsx'
import LocationList from '../../features/locations/LocationList.tsx'
import { createLocationMutation } from '../../features/locations/mutations.ts'
import { locationsQuery } from '../../features/locations/queries.ts'

export const Route = createFileRoute('/_authenticated/home')({
  validateSearch: z.object({ q: z.coerce.string().trim().optional() }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(locationsQuery()),
  component: HomePage,
})

function SearchResults({ q }: { q: string }) {
  const { data: results, isLoading, error } = useQuery(itemSearchQuery(q))

  return (
    <>
      <h1>Results for “{q}”</h1>
      {isLoading && <p role="status">Searching…</p>}
      {error && <p role="alert">{unexpectedError}</p>}
      {results?.length === 0 && <p role="status">No items match “{q}”.</p>}
      {!!results?.length && (
        <ul className="flex flex-col gap-3">
          {results.map(({ id, name, quantity, boxCode, locationName }) => (
            <li key={id} className="card">
              <span className="font-bold">
                {name} × {quantity}
              </span>
              <p className="text-muted-foreground mt-2">
                {locationName} ›{' '}
                <Link to="/boxes/$code" params={{ code: boxCode }}>
                  <code>{boxCode}</code>
                </Link>
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function HomePage() {
  const { q = '' } = Route.useSearch()

  return (
    <main className={q ? 'page' : 'page gap-7 pt-6'}>
      {q ? (
        <SearchResults q={q} />
      ) : (
        <>
          <h1>My locations</h1>
          <Link to="/home" search={{ add: true }} className={buttonVariants()}>
            <Plus aria-hidden />
            Add location
          </Link>
          <LocationList />
        </>
      )}
      <AddDialog title="New location">
        {(close) => (
          <LocationForm
            mutation={createLocationMutation()}
            submitLabel="Add location"
            onSaved={close}
            onCancel={close}
          />
        )}
      </AddDialog>
    </main>
  )
}
