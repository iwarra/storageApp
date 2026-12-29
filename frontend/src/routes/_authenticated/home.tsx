import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { z } from 'zod'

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
    context.queryClient.query({ ...locationsQuery(), staleTime: 'static' }),
  component: HomePage,
})

function SearchResults({ q }: { q: string }) {
  const { data: results, isLoading, error } = useQuery(itemSearchQuery(q))

  return (
    <>
      <title>{`Results for “${q}” · Boxy`}</title>
      <h1>Results for “{q}”</h1>
      {isLoading && <p role="status">Searching…</p>}
      {error && <p role="alert">{unexpectedError}</p>}
      {results?.length === 0 && <p role="status">No items match “{q}”.</p>}
      {!!results?.length && (
        <ul role="list" className="flex flex-col gap-3">
          {results.map(({ id, name, quantity, boxCode, locationName }) => (
            <li key={id} className="card">
              <span className="font-bold">
                {name} × {quantity}
              </span>
              <p className="text-muted-foreground mt-2">
                {`${locationName} › `}
                <Link
                  to="/boxes/$code"
                  params={{ code: boxCode }}
                  className="-my-1.25 inline-flex py-1.25"
                >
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
          <title>My locations · Boxy</title>
          <h1>My locations</h1>
          <AddDialog label="Add location" title="New location">
            {(close) => (
              <LocationForm
                mutation={createLocationMutation()}
                submitLabel="Add location"
                onSaved={close}
                onCancel={close}
              />
            )}
          </AddDialog>
          <LocationList />
        </>
      )}
    </main>
  )
}
