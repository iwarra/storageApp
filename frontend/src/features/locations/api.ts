import { z } from 'zod'
import { request } from '../../api/client.ts'

const locationSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
})

const locationSummarySchema = locationSchema.extend({
  boxCount: z.number(),
  itemCount: z.number(),
})

const locationDetailsSchema = locationSchema.extend({
  boxes: z.array(
    z.object({
      code: z.string(),
      description: z.string().nullable(),
      itemCount: z.number(),
    }),
  ),
})

export type Location = z.infer<typeof locationSchema>
export type LocationDetails = z.infer<typeof locationDetailsSchema>
export type SaveLocation = Pick<Location, 'name' | 'description'>

const path = '/api/locations'

export const getLocations = (signal?: AbortSignal) =>
  request('GET', path, { signal, schema: z.array(locationSummarySchema) })

export const getLocation = (id: number, signal?: AbortSignal) =>
  request('GET', `${path}/${id}`, { signal, schema: locationDetailsSchema })

export const createLocation = (location: SaveLocation) =>
  request('POST', path, { body: location, schema: locationSchema })

export const updateLocation = (id: number, location: SaveLocation) =>
  request<void>('PUT', `${path}/${id}`, { body: location })

export const deleteLocation = (id: number) =>
  request<void>('DELETE', `${path}/${id}`)
