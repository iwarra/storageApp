import { queryOptions } from '@tanstack/react-query'
import { getLocation, getLocations } from './api.ts'

export const locationKeys = {
  all: ['locations'] as const,
  list: () => [...locationKeys.all, 'list'] as const,
  details: () => [...locationKeys.all, 'detail'] as const,
  detail: (id: number) => [...locationKeys.details(), id] as const,
}

export const locationsQuery = () =>
  queryOptions({
    queryKey: locationKeys.list(),
    queryFn: ({ signal }) => getLocations(signal),
  })

export const locationQuery = (id: number) =>
  queryOptions({
    queryKey: locationKeys.detail(id),
    queryFn: ({ signal }) => getLocation(id, signal),
  })
