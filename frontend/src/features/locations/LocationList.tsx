import { useSuspenseQuery } from '@tanstack/react-query'
import { locationsQuery } from './queries.ts'

function LocationList() {
  const { data: locations } = useSuspenseQuery(locationsQuery())

  if (locations.length === 0) return <p>No locations yet.</p>

  return (
    <ul>
      {locations.map(({ id, name, address }) => (
        <li key={id}>
          {name}
          {address && `, ${address}`}
        </li>
      ))}
    </ul>
  )
}

export default LocationList
