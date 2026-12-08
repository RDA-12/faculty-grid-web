import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'
import { AcademicDegree, EmploymentStatus } from '../utils'

export enum StaffUnitScope {
  university = 'university',
  faculty = 'faculty',
  program = 'program',
}

const staffBaseFields = {
  name: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  displayName: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  facultyId: z.string({ error: 'Form tidak valid' }).nullable(),
  programId: z.string({ error: 'Form tidak valid' }).nullable(),
  employmentStatus: z.enum(EmploymentStatus, {
    error: 'Wajib diisi',
  }),
  rankId: z.string({ error: 'Form tidak valid' }).nullable(),
  functionalTitleId: z.string({ error: 'Form tidak valid' }).nullable(),
  academicDegree: z.enum(AcademicDegree, {
    error: 'Wajib diisi',
  }),
}

function validateRankForEmploymentStatus(
  data: {
    employmentStatus: EmploymentStatus
    rankId: string | null
  },
  ctx: z.RefinementCtx,
) {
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

export const CreateStaffSchema = z
  .object(staffBaseFields)
  .superRefine((data, ctx) => {
    const hasFaculty = Boolean(
      data.facultyId && data.facultyId.trim().length > 0,
    )
    const hasProgram = Boolean(
      data.programId && data.programId.trim().length > 0,
    )
    if (hasFaculty && hasProgram) {
      ctx.addIssue({
        code: 'custom',
        path: ['programId'],
        message: 'Tidak boleh memilih fakultas dan program studi bersamaan',
      })
    }
    validateRankForEmploymentStatus(data, ctx)
  })

export type CreateStaffRequest = z.infer<typeof CreateStaffSchema>

export const UpdateStaffSchema = CreateStaffSchema

export type UpdateStaffRequest = z.infer<typeof UpdateStaffSchema>

export const CreateStaffFormSchema = z
  .object({
    ...staffBaseFields,
    unitScope: z.enum(StaffUnitScope, {
      error: 'Wajib diisi',
    }),
  })
  .superRefine((data, ctx) => {
    if (
      data.unitScope === StaffUnitScope.faculty &&
      (!data.facultyId || data.facultyId.trim().length === 0)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['facultyId'],
        message: 'Wajib diisi',
      })
    }
    if (
      data.unitScope === StaffUnitScope.program &&
      (!data.programId || data.programId.trim().length === 0)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['programId'],
        message: 'Wajib diisi',
      })
    }
    validateRankForEmploymentStatus(data, ctx)
  })

export type CreateStaffFormValues = z.infer<typeof CreateStaffFormSchema>

export const UpdateStaffFormSchema = CreateStaffFormSchema

export type UpdateStaffFormValues = z.infer<typeof UpdateStaffFormSchema>

export const StaffQueryScheme = z
  .object({
    search: z.string().optional(),
    facultyId: z.string().optional(),
    programId: z.string().optional(),
    employmentStatus: z.enum(EmploymentStatus).optional(),
    academicDegree: z.enum(AcademicDegree).optional(),
    rankId: z.string().optional(),
    functionalTitleId: z.string().optional(),
  })
  .and(PaginationQuerySchema)

export type StaffQueryParams = z.input<typeof StaffQueryScheme>
