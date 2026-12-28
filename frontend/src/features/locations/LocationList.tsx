import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { locationsQuery } from './queries.ts'

function LocationList() {
  const { data: locations } = useSuspenseQuery(locationsQuery())

  if (locations.length === 0) return <p>No locations yet.</p>

  return (
    <ul>
      {locations.map(({ id, name, description }) => (
        <li key={id}>
          <Link to="/locations/$locationId" params={{ locationId: id }}>
            {name}
          </Link>
          {description && `, ${description}`}
        </li>
      ))}
    </ul>
  )
}

export default LocationList
