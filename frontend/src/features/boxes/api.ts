import { z } from 'zod'
import { request } from '../../api/client.ts'

const boxSchema = z.object({
  code: z.string(),
  description: z.string().nullable(),
  locationId: z.number(),
  locationName: z.string(),
})

const itemSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  quantity: z.number(),
})

const boxDetailsSchema = boxSchema.extend({ items: z.array(itemSchema) })

export const boxDescriptionSchema = z
  .string()
  .trim()
  .max(1000, 'Use at most 1000 characters.')
  .transform((description) => description || null)

export type Box = z.infer<typeof boxSchema>
export type CreateBox = Pick<Box, 'description'>
export type CreateItem = Omit<z.infer<typeof itemSchema>, 'id'>
export type UpdateBox = Pick<Box, 'description'> &
  Partial<Pick<Box, 'locationId'>>

const boxPath = (code: string) => `/api/boxes/${encodeURIComponent(code)}`

export const getBox = (code: string, signal?: AbortSignal) =>
  request('GET', boxPath(code), { signal, schema: boxDetailsSchema })

export const createBox = (locationId: number, box: CreateBox) =>
  request('POST', `/api/locations/${locationId}/boxes`, {
    body: box,
    schema: boxSchema,
  })

export const createItem = (code: string, item: CreateItem) =>
  request('POST', `${boxPath(code)}/items`, {
    body: item,
    schema: itemSchema,
  })

export const updateBox = (code: string, box: UpdateBox) =>
  request<void>('PUT', boxPath(code), { body: box })

export const deleteBox = (code: string) =>
  request<void>('DELETE', boxPath(code))
