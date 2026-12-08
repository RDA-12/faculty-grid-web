import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'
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

export const UpdateCohortSchema = CreateCohortSchema

export type UpdateCohortRequest = z.infer<typeof UpdateCohortSchema>

export const CohortsQueryScheme = z
  .object({
    search: z.string().optional(),
    status: z.enum(CohortStatus).optional(),
    entryYear: z.number().int().min(1900).max(2100).optional(),
  })
  .and(PaginationQuerySchema)

export type CohortsQueryParams = z.input<typeof CohortsQueryScheme>
