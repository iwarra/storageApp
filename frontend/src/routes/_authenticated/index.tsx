import { createFileRoute, useNavigate } from '@tanstack/react-router'

import LocationForm from '../../features/locations/LocationForm.tsx'
import LocationList from '../../features/locations/LocationList.tsx'
import { createLocationMutation } from '../../features/locations/mutations.ts'
import { locationsQuery } from '../../features/locations/queries.ts'

export const Route = createFileRoute('/_authenticated/')({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(locationsQuery()),
  component: HomePage,
})

function HomePage() {
  const { auth } = Route.useRouteContext()
  const navigate = useNavigate()

  const logout = async () => {
    auth.logout()
    await navigate({ to: '/login' })
  }

  return (
    <main>
      <h1>My locations</h1>
      <LocationForm
        mutation={createLocationMutation()}
        submitLabel="Add location"
      />
      <LocationList />
      <button type="button" onClick={logout}>
        Log out
      </button>
    </main>
  )
}
