import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'
import { TitleScope } from './titles.types'

export const CreateTitleSchema = z.object({
  name: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  scope: z.enum(TitleScope, {
    error: 'Wajib diisi',
  }),
})

export type CreateTitleRequest = z.infer<typeof CreateTitleSchema>

export const UpdateTitleSchema = CreateTitleSchema

export type UpdateTitleRequest = z.infer<typeof UpdateTitleSchema>

export const TitlesQueryScheme = z
  .object({
    search: z.string().optional(),
    scope: z.enum(TitleScope).optional(),
  })
  .and(PaginationQuerySchema)

export type TitlesQueryParams = z.input<typeof TitlesQueryScheme>
