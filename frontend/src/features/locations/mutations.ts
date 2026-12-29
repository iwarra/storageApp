import { mutationOptions } from '@tanstack/react-query'
import { boxKeys } from '../boxes/queries.ts'
import {
  createLocation,
  deleteLocation,
  updateLocation,
  type SaveLocation,
} from './api.ts'
import { locationKeys } from './queries.ts'

export const createLocationMutation = () =>
  mutationOptions({
    mutationFn: createLocation,
    onSuccess: (_data, _location, _result, { client }) =>
      client.invalidateQueries({ queryKey: locationKeys.list() }),
  })

export const updateLocationMutation = (id: number) =>
  mutationOptions({
    mutationFn: (location: SaveLocation) => updateLocation(id, location),
    onSuccess: (_data, _location, _result, { client }) =>
      Promise.all([
        client.invalidateQueries({ queryKey: locationKeys.list() }),
        client.invalidateQueries({ queryKey: locationKeys.detail(id) }),
        client.invalidateQueries({ queryKey: boxKeys.all }),
      ]),
  })

export const deleteLocationMutation = (
  id: number,
  leavePage: () => Promise<void>,
) =>
  mutationOptions({
    mutationFn: () => deleteLocation(id),
    onSuccess: async (_data, _variables, _result, { client }) => {
      await client.invalidateQueries({ queryKey: locationKeys.list() })
      await leavePage()
      client.removeQueries({ queryKey: locationKeys.detail(id) })
      client.removeQueries({ queryKey: boxKeys.all })
    },
  })
