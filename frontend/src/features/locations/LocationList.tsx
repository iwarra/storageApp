import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Warehouse } from 'lucide-react'
import { locationsQuery } from './queries.ts'

function LocationList() {
  const { data: locations } = useSuspenseQuery(locationsQuery())

  if (locations.length === 0) return <p>No locations yet.</p>

  return (
    <ul role="list" className="grid gap-5 sm:grid-cols-2">
      {locations.map(({ id, name, description, boxCount, itemCount }) => (
        <li key={id}>
          <Link
            to="/locations/$locationId"
            params={{ locationId: id }}
            className="card flex h-full gap-3 no-underline"
          >
            <Warehouse aria-hidden className="text-boxy-accent shrink-0" />
            <span className="min-w-0 wrap-break-word">
              <span className="block font-bold">{name}</span>
              {description && <span className="block">{description}</span>}
              <span className="text-muted-foreground block">
                {boxCount} {boxCount === 1 ? 'box' : 'boxes'} ·{' '}
                {`${itemCount} `}
                {itemCount === 1 ? 'item' : 'items'}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default LocationList
