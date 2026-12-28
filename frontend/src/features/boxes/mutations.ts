import { mutationOptions } from '@tanstack/react-query'
import { locationKeys } from '../locations/queries.ts'
import {
  createBox,
  deleteBox,
  updateBox,
  type CreateBox,
  type UpdateBox,
} from './api.ts'
import { boxKeys } from './queries.ts'

export const createBoxMutation = (locationId: number) =>
  mutationOptions({
    mutationFn: (box: CreateBox) => createBox(locationId, box),
    onSuccess: (_data, _box, _result, { client }) =>
      client.invalidateQueries({ queryKey: locationKeys.detail(locationId) }),
  })

export const updateBoxMutation = (code: string) =>
  mutationOptions({
    mutationFn: (box: UpdateBox) => updateBox(code, box),
    onSuccess: (_data, _box, _result, { client }) =>
      Promise.all([
        client.invalidateQueries({ queryKey: boxKeys.detail(code) }),
        client.invalidateQueries({ queryKey: locationKeys.details() }),
      ]),
  })

export const deleteBoxMutation = (
  code: string,
  leavePage: () => Promise<void>,
) =>
  mutationOptions({
    mutationFn: () => deleteBox(code),
    onSuccess: async (_data, _variables, _result, { client }) => {
      await client.invalidateQueries({ queryKey: locationKeys.details() })
      await leavePage()
      client.removeQueries({ queryKey: boxKeys.detail(code) })
    },
  })
