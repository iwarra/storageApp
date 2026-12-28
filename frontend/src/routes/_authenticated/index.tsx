import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { z } from 'zod'

import { unexpectedError } from '../../api/http.ts'
import { itemSearchQuery } from '../../features/boxes/queries.ts'
import LocationForm from '../../features/locations/LocationForm.tsx'
import LocationList from '../../features/locations/LocationList.tsx'
import { createLocationMutation } from '../../features/locations/mutations.ts'
import { locationsQuery } from '../../features/locations/queries.ts'

export const Route = createFileRoute('/_authenticated/')({
  validateSearch: z.object({ q: z.coerce.string().trim().optional() }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(locationsQuery()),
  component: HomePage,
})

function SearchResults({ q }: { q: string }) {
  const { data: results, isLoading, error } = useQuery(itemSearchQuery(q))

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <Link to="/">My locations</Link>
      <h1>Search results</h1>
      {isLoading && <p role="status">Searching…</p>}
      {error && <p role="alert">{unexpectedError}</p>}
      {results?.length === 0 && <p role="status">No items match “{q}”.</p>}
      {!!results?.length && (
        <ul className="flex w-[min(24rem,100%-2rem)] flex-col divide-y">
          {results.map(({ id, name, quantity, boxCode, locationName }) => (
            <li key={id} className="py-3">
              {name} × {quantity}
              <p className="text-muted-foreground">
                {locationName} ›{' '}
                <Link to="/boxes/$code" params={{ code: boxCode }}>
                  <code>{boxCode}</code>
                </Link>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function HomePage() {
  const { auth } = Route.useRouteContext()
  const { q = '' } = Route.useSearch()
  const navigate = Route.useNavigate()

  const logout = async () => {
    auth.logout()
    await navigate({ to: '/login' })
  }

  return (
    <main>
      <search>
        <form
          key={q}
          className="form"
          action={(data) =>
            navigate({ search: { q: String(data.get('q')).trim() } })
          }
        >
          <label htmlFor="search-q">Item name</label>
          <input
            id="search-q"
            type="search"
            name="q"
            defaultValue={q}
            maxLength={100}
            required
            pattern=".*\S.*"
            title="Enter an item name."
          />
          <button type="submit">Search</button>
        </form>
      </search>
      {q ? (
        <SearchResults q={q} />
      ) : (
        <>
          <h1>My locations</h1>
          <LocationForm
            mutation={createLocationMutation()}
            submitLabel="Add location"
          />
          <LocationList />
        </>
      )}
      <button type="button" onClick={logout}>
        Log out
      </button>
    </main>
  )
}
