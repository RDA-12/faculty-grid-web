import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'
import { Role } from './user.types'

export const UserRoleSchema = z
  .object({
    role: z.enum(Role, { error: 'Wajib diisi' }),
    facultyId: z.string({ error: 'Form tidak valid' }).nullable().optional(),
    programId: z.string({ error: 'Form tidak valid' }).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.role === Role.adminFaculty &&
      (!data.facultyId || data.facultyId.trim().length === 0)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['facultyId'],
        message: 'Wajib diisi',
      })
    }
    if (
      data.role === Role.adminProgram &&
      (!data.programId || data.programId.trim().length === 0)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['programId'],
        message: 'Wajib diisi',
      })
    }
  })

export const CreateUserSchema = z.object({
  name: z
    .string({ error: 'Form tidak valid' })
    .trim()
    .min(1, { error: 'Wajib diisi' }),
  email: z.email({ error: 'Email tidak valid' }).trim(),
  password: z
    .string({ error: 'Form tidak valid' })
    .min(8, { error: 'Minimal 8 karakter' }),
  roles: z
    .array(UserRoleSchema, { error: 'Form tidak valid' })
    .min(1, { error: 'Minimal pilih 1 role' }),
})

export type CreateUserRequest = z.infer<typeof CreateUserSchema>

export const UpdateUserSchema = CreateUserSchema.omit({ password: true })

export type UpdateUserRequest = z.infer<typeof UpdateUserSchema>

export const UpdateCurrentUserSchema = UpdateUserSchema.omit({ roles: true })

export type UpdateCurrentUserRequest = z.infer<typeof UpdateCurrentUserSchema>

export const UsersQueryScheme = z
  .object({
    search: z.string().optional(),
    role: z.enum(Role).optional(),
    facultyId: z.string().optional(),
    programId: z.string().optional(),
  })
  .and(PaginationQuerySchema)

export type UsersQueryParams = z.input<typeof UsersQueryScheme>
