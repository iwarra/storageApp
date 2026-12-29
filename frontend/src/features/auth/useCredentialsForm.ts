import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { Credentials } from './api.ts'

const credentialsSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter a password.'),
})

export const newCredentialsSchema = credentialsSchema.extend({
  password: z
    .string()
    .min(1, 'Enter a password.')
    .min(6, 'Use at least 6 characters.')
    .regex(/[A-Z]/, 'Add an uppercase letter.')
    .regex(/[a-z]/, 'Add a lowercase letter.')
    .regex(/[0-9]/, 'Add a number.')
    .regex(/[^A-Za-z0-9]/, 'Add a symbol, such as ! or ?.'),
})

export function useCredentialsForm(schema = credentialsSchema) {
  return useForm<Credentials>({ resolver: zodResolver(schema) })
}
