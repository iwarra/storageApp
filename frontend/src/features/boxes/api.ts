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

const searchResultsSchema = z.array(
  z.object({
    id: z.number(),
    name: z.string(),
    quantity: z.number(),
    boxCode: z.string(),
    locationName: z.string(),
  }),
)

export const boxDescriptionSchema = z
  .string()
  .trim()
  .max(1000, 'Use at most 1000 characters.')
  .transform((description) => description || null)

export type Box = z.infer<typeof boxSchema>
export type CreateBox = Pick<Box, 'description'>
export type Item = z.infer<typeof itemSchema>
export type SaveItem = Omit<Item, 'id'>
export type UpdateBox = Pick<Box, 'description'> &
  Partial<Pick<Box, 'locationId'>>

const boxPath = (code: string) => `/api/boxes/${encodeURIComponent(code)}`

export const boxUrl = (code: string) =>
  `${window.location.origin}/boxes/${encodeURIComponent(code)}`

export const getBox = (code: string, signal?: AbortSignal) =>
  request('GET', boxPath(code), { signal, schema: boxDetailsSchema })

export const searchItems = (q: string, signal?: AbortSignal) =>
  request('GET', `/api/items/search?${new URLSearchParams({ q })}`, {
    signal,
    schema: searchResultsSchema,
  })

export const createBox = (locationId: number, box: CreateBox) =>
  request('POST', `/api/locations/${locationId}/boxes`, {
    body: box,
    schema: boxSchema,
  })

export const createItem = (code: string, item: SaveItem) =>
  request('POST', `${boxPath(code)}/items`, {
    body: item,
    schema: itemSchema,
  })

const itemPath = (id: number) => `/api/items/${id}`

export const updateItem = (id: number, item: SaveItem) =>
  request<void>('PUT', itemPath(id), { body: item })

export const moveItem = (id: number, boxCode: string) =>
  request<void>('PATCH', `${itemPath(id)}/move`, { body: { boxCode } })

export const deleteItem = (id: number) => request<void>('DELETE', itemPath(id))

export const updateBox = (code: string, box: UpdateBox) =>
  request<void>('PUT', boxPath(code), { body: box })

export const deleteBox = (code: string) =>
  request<void>('DELETE', boxPath(code))
