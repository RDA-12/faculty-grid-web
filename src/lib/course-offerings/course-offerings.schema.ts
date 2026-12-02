import z from 'zod'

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
