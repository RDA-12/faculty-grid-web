import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'

export const CreateBuildingSchema = z.object({
  name: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
})

export type CreateBuildingRequest = z.infer<typeof CreateBuildingSchema>

export const UpdateBuildingSchema = CreateBuildingSchema

export type UpdateBuildingRequest = z.infer<typeof UpdateBuildingSchema>

export const BuildingsQueryScheme = z
  .object({
    search: z.string().optional(),
  })
  .and(PaginationQuerySchema)

export type BuildingsQueryParams = z.input<typeof BuildingsQueryScheme>
