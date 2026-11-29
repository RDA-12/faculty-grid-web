import z from 'zod'
import { CourseType } from './course.types'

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
})

export type CreateCourseRequest = z.infer<typeof CreateCourseSchema>
