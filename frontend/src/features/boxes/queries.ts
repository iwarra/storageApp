import { queryOptions } from '@tanstack/react-query'
import { getBox } from './api.ts'

export const boxKeys = {
  all: ['boxes'] as const,
  detail: (code: string) => [...boxKeys.all, 'detail', code] as const,
}

export const boxQuery = (code: string) =>
  queryOptions({
    queryKey: boxKeys.detail(code),
    queryFn: ({ signal }) => getBox(code, signal),
  })
