import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'
import { AcademicDegree, EmploymentStatus } from '../utils'
import { LecturerType } from './lecturer.types'

export const CreateLecturerSchema = z
  .object({
    name: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
    displayName: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
    type: z.enum(LecturerType, {
      error: 'Wajib diisi',
    }),
    programId: z.string({ error: 'Form tidak valid' }).nullable(),
    employmentStatus: z
      .enum(EmploymentStatus, {
        error: 'Wajib diisi',
      })
      .nullable(),
    rankId: z.string({ error: 'Form tidak valid' }).nullable(),
    functionalTitleId: z.string({ error: 'Form tidak valid' }).nullable(),
    academicDegree: z.enum(AcademicDegree, {
      error: 'Wajib diisi',
    }),
  })
  .superRefine((data, ctx) => {
    if (data.type === LecturerType.internal) {
      if (!data.programId || data.programId.trim().length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['programId'],
          message: 'Wajib diisi',
        })
      }

      if (!data.employmentStatus) {
        ctx.addIssue({
          code: 'custom',
          path: ['employmentStatus'],
          message: 'Wajib diisi',
        })
      }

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
    }
  })

export type CreateLecturerRequest = z.infer<typeof CreateLecturerSchema>

export const UpdateLecturerSchema = CreateLecturerSchema

export type UpdateLecturerRequest = z.infer<typeof UpdateLecturerSchema>

export const LecturersQueryScheme = z
  .object({
    search: z.string().optional(),
    type: z.enum(LecturerType).optional(),
    programId: z.string().optional(),
    employmentStatus: z.enum(EmploymentStatus).optional(),
    academicDegree: z.enum(AcademicDegree).optional(),
    rankId: z.string().optional(),
    functionalTitleId: z.string().optional(),
  })
  .and(PaginationQuerySchema)

export type LecturersQueryParams = z.input<typeof LecturersQueryScheme>
