import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'
import { CourseDeliveryType, CourseType } from './course.types'

export const CreateCourseSchema = z.object({
  programId: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  code: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  name: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  credits: z
    .number({ error: 'Wajib diisi' })
    .int({ error: 'Harus berupa bilangan bulat' })
    .min(1, { error: 'Minimal 1' }),
  semester: z
    .number({ error: 'Wajib diisi' })
    .int({ error: 'Harus berupa bilangan bulat' })
    .min(1, { error: 'Minimal 1' })
    .max(16, { error: 'Maksimal 16' }),
  courseType: z.enum(CourseType, {
    error: 'Wajib diisi',
  }),
  deliveryType: z.enum(CourseDeliveryType, {
    error: 'Wajib diisi',
  }),
})

export type CreateCourseRequest = z.infer<typeof CreateCourseSchema>

export const UpdateCourseSchema = CreateCourseSchema

export type UpdateCourseRequest = z.infer<typeof UpdateCourseSchema>

export const CoursesQueryScheme = z
  .object({
    search: z.string().optional(),
    programId: z.string().optional(),
    semester: z.number().int().min(1).max(16).optional(),
    courseType: z.enum(CourseType).optional(),
    deliveryType: z.enum(CourseDeliveryType).optional(),
  })
  .and(PaginationQuerySchema)

export type CoursesQueryParams = z.input<typeof CoursesQueryScheme>
