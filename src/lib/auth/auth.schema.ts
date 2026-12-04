import z from 'zod'

export const LoginSchema = z.object({
  email: z.email('Email tidak valid').trim(),
  password: z.string().trim().min(1, { error: 'Wajib diisi' }),
})

export type LoginRequest = z.infer<typeof LoginSchema>
