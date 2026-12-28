import { mutationOptions } from '@tanstack/react-query'
import { login, register } from './api.ts'

export const loginMutation = () => mutationOptions({ mutationFn: login })

export const registerMutation = () => mutationOptions({ mutationFn: register })
