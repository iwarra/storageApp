import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { icons } from './icons.ts'
import { locationsQuery } from './queries.ts'

function LocationList() {
  const { data: locations } = useSuspenseQuery(locationsQuery())

  if (locations.length === 0) return <p>No locations yet.</p>

  const idsByAge = locations.map(({ id }) => id).sort((a, b) => a - b)

  return (
    <ul role="list" className="grid gap-5 sm:grid-cols-2">
      {locations.map(({ id, name, description, boxCount, itemCount }) => {
        const { Icon, color } = icons[idsByAge.indexOf(id) % icons.length]

        return (
          <li key={id}>
            <Link
              to="/locations/$locationId"
              params={{ locationId: id }}
              className="card flex h-full items-center gap-4 no-underline"
            >
              <Icon
                aria-hidden
                strokeWidth={1.5}
                className={`size-11 shrink-0 ${color}`}
              />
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
        )
      })}
    </ul>
  )
}

export default LocationList
