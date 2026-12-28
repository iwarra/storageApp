import { z } from 'zod'
import { request } from '../../api/client.ts'

const boxSchema = z.object({
  code: z.string(),
  name: z.string(),
  locationId: z.number(),
  locationName: z.string(),
})

export const boxNameSchema = z
  .string()
  .trim()
  .min(1, 'Enter a name.')
  .max(100, 'Use at most 100 characters.')

export type Box = z.infer<typeof boxSchema>
export type CreateBox = Pick<Box, 'name'>
export type UpdateBox = Pick<Box, 'name'> & Partial<Pick<Box, 'locationId'>>

const boxPath = (code: string) => `/api/boxes/${encodeURIComponent(code)}`

export const getBox = (code: string, signal?: AbortSignal) =>
  request('GET', boxPath(code), { signal, schema: boxSchema })

export const createBox = (locationId: number, box: CreateBox) =>
  request('POST', `/api/locations/${locationId}/boxes`, {
    body: box,
    schema: boxSchema,
  })

export const updateBox = (code: string, box: UpdateBox) =>
  request<void>('PUT', boxPath(code), { body: box })

export const deleteBox = (code: string) =>
  request<void>('DELETE', boxPath(code))
