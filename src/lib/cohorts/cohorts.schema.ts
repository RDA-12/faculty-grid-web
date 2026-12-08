import z from 'zod'
import { CohortStatus } from './cohort.types'

export const CreateCohortSchema = z.object({
  name: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  entryYear: z
    .number({ error: 'Wajib diisi' })
    .int({ error: 'Harus berupa bilangan bulat' })
    .min(1900, { error: 'Minimal 1900' })
    .max(2100, { error: 'Maksimal 2100' }),
  status: z.enum(CohortStatus, { error: 'Wajib diisi' }),
})

export type CreateCohortRequest = z.infer<typeof CreateCohortSchema>
