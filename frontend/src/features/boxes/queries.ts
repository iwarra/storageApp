import { queryOptions } from '@tanstack/react-query'
import { getBox, searchItems } from './api.ts'

export const boxKeys = {
  all: ['boxes'] as const,
  detail: (code: string) => [...boxKeys.all, 'detail', code] as const,
  search: (q: string) => [...boxKeys.all, 'search', q] as const,
}

export const boxQuery = (code: string) =>
  queryOptions({
    queryKey: boxKeys.detail(code),
    queryFn: ({ signal }) => getBox(code, signal),
  })

export const itemSearchQuery = (q: string) =>
  queryOptions({
    queryKey: boxKeys.search(q),
    queryFn: ({ signal }) => searchItems(q, signal),
    enabled: q !== '',
    staleTime: 0,
  })
