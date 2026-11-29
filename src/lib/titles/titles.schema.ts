import z from 'zod'
import { TitleScope } from './titles.types'

export const CreateTitleSchema = z.object({
  name: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  scope: z.enum(TitleScope, {
    error: 'Wajib diisi',
  }),
})

export type CreateTitleRequest = z.infer<typeof CreateTitleSchema>
