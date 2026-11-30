import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'
import { AcademicDegree, EmploymentStatus } from './lecturer.types'

export const CreateLecturerSchema = z
  .object({
    name: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
    displayName: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
    programId: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
    employmentStatus: z.enum(EmploymentStatus, {
      error: 'Wajib diisi',
    }),
    rankId: z.string({ error: 'Form tidak valid' }).nullable(),
    functionalTitleId: z.string({ error: 'Form tidak valid' }).nullable(),
    academicDegree: z.enum(AcademicDegree, {
      error: 'Wajib diisi',
    }),
  })
  .superRefine((data, ctx) => {
    if (
      (data.employmentStatus === EmploymentStatus.asn ||
        data.employmentStatus === EmploymentStatus.military) &&
      (!data.rankId || data.rankId.trim().length === 0)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['rankId'],
        message: 'Wajib diisi',
      })
    }
  })

export type CreateLecturerRequest = z.infer<typeof CreateLecturerSchema>

export const UpdateLecturerSchema = CreateLecturerSchema

export type UpdateLecturerRequest = z.infer<typeof UpdateLecturerSchema>

export const LecturersQueryScheme = z
  .object({
    search: z.string().optional(),
    programId: z.string().optional(),
    employmentStatus: z.enum(EmploymentStatus).optional(),
    academicDegree: z.enum(AcademicDegree).optional(),
    rankId: z.string().optional(),
    functionalTitleId: z.string().optional(),
  })
  .and(PaginationQuerySchema)

export type LecturersQueryParams = z.input<typeof LecturersQueryScheme>
