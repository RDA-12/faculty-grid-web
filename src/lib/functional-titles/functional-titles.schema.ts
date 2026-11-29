import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'

export const CreateFunctionalTitleSchema = z.object({
  name: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
})

export type CreateFunctionalTitleRequest = z.infer<
  typeof CreateFunctionalTitleSchema
>

export const UpdateFunctionalTitleSchema = CreateFunctionalTitleSchema

export type UpdateFunctionalTitleRequest = z.infer<
  typeof UpdateFunctionalTitleSchema
>

export const FunctionalTitlesQueryScheme = z
  .object({
    search: z.string().optional(),
  })
  .and(PaginationQuerySchema)

export type FunctionalTitlesQueryParams = z.input<
  typeof FunctionalTitlesQueryScheme
>
