import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { Credentials } from './authApi.ts'

const credentialsSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter a password.'),
})

export function useCredentialsForm() {
  return useForm<Credentials>({ resolver: zodResolver(credentialsSchema) })
}
