import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Archive, Boxes, Container, Package, PackageOpen } from 'lucide-react'
import { locationsQuery } from './queries.ts'

const icons = [
  { Icon: Package, color: 'text-indigo-600 dark:text-indigo-300' },
  { Icon: Boxes, color: 'text-purple-600 dark:text-purple-300' },
  { Icon: Archive, color: 'text-emerald-700 dark:text-emerald-300' },
  { Icon: Container, color: 'text-rose-600 dark:text-rose-300' },
  { Icon: PackageOpen, color: 'text-sky-700 dark:text-sky-300' },
]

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
              <Icon aria-hidden className={`size-11 shrink-0 ${color}`} />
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
