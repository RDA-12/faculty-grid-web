import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'
import { Role } from './user.types'

export const UsersQueryScheme = z
  .object({
    search: z.string().optional(),
    role: z.enum(Role).optional(),
    facultyId: z.string().optional(),
    programId: z.string().optional(),
  })
  .and(PaginationQuerySchema)

export type UsersQueryParams = z.input<typeof UsersQueryScheme>
