import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'
import { AcademicYearStatus } from './academic-year.types'
import { CreateTermInputSchema } from '../terms/terms.schema'

const dateStringSchema = z
  .string({ error: 'Form tidak valid' })
  .min(1, { error: 'Wajib diisi' })
  .pipe(z.iso.date({ error: 'Format tanggal tidak valid' }))

export const CreateAcademicYearSchema = z
  .object({
    name: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
    startDate: dateStringSchema,
    endDate: dateStringSchema,
    status: z.enum(AcademicYearStatus, { error: 'Wajib diisi' }),
  })
  .refine(
    (data) => !data.startDate || !data.endDate || data.endDate > data.startDate,
    {
      error: 'Tanggal selesai harus setelah tanggal mulai',
      path: ['endDate'],
    },
  )

export type CreateAcademicYearRequest = z.infer<typeof CreateAcademicYearSchema>

export const UpdateAcademicYearSchema = CreateAcademicYearSchema

export type UpdateAcademicYearRequest = z.infer<typeof UpdateAcademicYearSchema>

export const CreateAcademicYearFormSchema = z
  .object({
    name: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
    startDate: dateStringSchema,
    endDate: dateStringSchema,
    status: z.enum(AcademicYearStatus, { error: 'Wajib diisi' }),
    terms: z.array(CreateTermInputSchema),
  })
  .refine(
    (data) => !data.startDate || !data.endDate || data.endDate > data.startDate,
    {
      error: 'Tanggal selesai harus setelah tanggal mulai',
      path: ['endDate'],
    },
  )

export type CreateAcademicYearFormValues = z.infer<
  typeof CreateAcademicYearFormSchema
>

export const AcademicYearsQueryScheme = z
  .object({
    search: z.string().optional(),
    status: z.enum(AcademicYearStatus).optional(),
  })
  .and(PaginationQuerySchema)

export type AcademicYearsQueryParams = z.input<typeof AcademicYearsQueryScheme>
