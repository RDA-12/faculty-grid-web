import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'

export const CreateCourseOfferingSchema = z.object({
  termId: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  courseId: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  name: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
})

export type CreateCourseOfferingRequest = z.infer<
  typeof CreateCourseOfferingSchema
>

export const UpdateCourseOfferingSchema = CreateCourseOfferingSchema

export type UpdateCourseOfferingRequest = z.infer<
  typeof UpdateCourseOfferingSchema
>

export const CourseOfferingsQueryScheme = z
  .object({
    search: z.string().optional(),
    termId: z.string().optional(),
    courseId: z.string().optional(),
  })
  .and(PaginationQuerySchema)

export type CourseOfferingsQueryParams = z.input<
  typeof CourseOfferingsQueryScheme
>
