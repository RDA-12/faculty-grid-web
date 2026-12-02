import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'
import { TermStatus } from './term.types'

const dateStringSchema = z
  .string({ error: 'Form tidak valid' })
  .min(1, { error: 'Wajib diisi' })
  .pipe(z.iso.date({ error: 'Format tanggal tidak valid' }))

export const CreateTermInputSchema = z
  .object({
    name: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
    startDate: dateStringSchema,
    endDate: dateStringSchema,
    status: z.enum(TermStatus, { error: 'Wajib diisi' }),
  })
  .refine(
    (data) => !data.startDate || !data.endDate || data.endDate > data.startDate,
    {
      error: 'Tanggal selesai harus setelah tanggal mulai',
      path: ['endDate'],
    },
  )

export type CreateTermInput = z.infer<typeof CreateTermInputSchema>

export const CreateTermSchema = z
  .object({
    academicYearId: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
    name: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
    startDate: dateStringSchema,
    endDate: dateStringSchema,
    status: z.enum(TermStatus, { error: 'Wajib diisi' }),
  })
  .refine(
    (data) => !data.startDate || !data.endDate || data.endDate > data.startDate,
    {
      error: 'Tanggal selesai harus setelah tanggal mulai',
      path: ['endDate'],
    },
  )

export type CreateTermRequest = z.infer<typeof CreateTermSchema>

export const UpdateTermSchema = CreateTermSchema

export type UpdateTermRequest = z.infer<typeof UpdateTermSchema>

export const TermsQueryScheme = z
  .object({
    search: z.string().optional(),
    academicYearId: z.string().optional(),
    status: z.enum(TermStatus).optional(),
  })
  .and(PaginationQuerySchema)

export type TermsQueryParams = z.input<typeof TermsQueryScheme>
