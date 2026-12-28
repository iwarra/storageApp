import { mutationOptions } from '@tanstack/react-query'
import { locationKeys } from '../locations/queries.ts'
import {
  createBox,
  createItem,
  deleteBox,
  deleteItem,
  moveItem,
  updateBox,
  updateItem,
  type CreateBox,
  type SaveItem,
  type UpdateBox,
} from './api.ts'
import { boxKeys } from './queries.ts'

export const createBoxMutation = (locationId: number) =>
  mutationOptions({
    mutationFn: (box: CreateBox) => createBox(locationId, box),
    onSuccess: (_data, _box, _result, { client }) =>
      client.invalidateQueries({ queryKey: locationKeys.all }),
  })

export const createItemMutation = (code: string) =>
  mutationOptions({
    mutationFn: (item: SaveItem) => createItem(code, item),
    onSuccess: (_data, _item, _result, { client }) =>
      Promise.all([
        client.invalidateQueries({ queryKey: boxKeys.detail(code) }),
        client.invalidateQueries({ queryKey: locationKeys.list() }),
      ]),
  })

export const updateItemMutation = (code: string, id: number) =>
  mutationOptions({
    mutationFn: (item: SaveItem) => updateItem(id, item),
    onSuccess: (_data, _item, _result, { client }) =>
      client.invalidateQueries({ queryKey: boxKeys.detail(code) }),
  })

export const moveItemMutation = (id: number) =>
  mutationOptions({
    mutationFn: (boxCode: string) => moveItem(id, boxCode),
    onSuccess: (_data, _boxCode, _result, { client }) =>
      Promise.all([
        client.invalidateQueries({ queryKey: boxKeys.all }),
        client.invalidateQueries({ queryKey: locationKeys.list() }),
      ]),
  })

export const deleteItemMutation = (code: string, id: number) =>
  mutationOptions({
    mutationFn: () => deleteItem(id),
    onSuccess: (_data, _variables, _result, { client }) =>
      Promise.all([
        client.invalidateQueries({ queryKey: boxKeys.detail(code) }),
        client.invalidateQueries({ queryKey: locationKeys.list() }),
      ]),
  })

export const updateBoxMutation = (code: string) =>
  mutationOptions({
    mutationFn: (box: UpdateBox) => updateBox(code, box),
    onSuccess: (_data, _box, _result, { client }) =>
      Promise.all([
        client.invalidateQueries({ queryKey: boxKeys.detail(code) }),
        client.invalidateQueries({ queryKey: locationKeys.all }),
      ]),
  })

export const deleteBoxMutation = (
  code: string,
  leavePage: () => Promise<void>,
) =>
  mutationOptions({
    mutationFn: () => deleteBox(code),
    onSuccess: async (_data, _variables, _result, { client }) => {
      await client.invalidateQueries({ queryKey: locationKeys.all })
      await leavePage()
      client.removeQueries({ queryKey: boxKeys.detail(code) })
    },
  })
