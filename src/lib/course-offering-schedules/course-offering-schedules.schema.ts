import z from 'zod'

const dateStringSchema = z
  .string({ error: 'Form tidak valid' })
  .min(1, { error: 'Wajib diisi' })
  .pipe(z.iso.date({ error: 'Format tanggal tidak valid' }))

const timeStringSchema = z
  .string({ error: 'Form tidak valid' })
  .min(1, { error: 'Wajib diisi' })
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: 'Format waktu tidak valid' })

export const CreateCourseOfferingScheduleSchema = z
  .object({
    courseOfferingId: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
    weekNumber: z
      .number({ error: 'Wajib diisi' })
      .int({ error: 'Harus berupa bilangan bulat' })
      .min(1, { error: 'Minimal 1' }),
    date: dateStringSchema,
    startTime: timeStringSchema,
    endTime: timeStringSchema,
    lecturerId: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
    roomId: z
      .string({ error: 'Form tidak valid' })
      .min(1, { error: 'Wajib diisi' }),
  })
  .refine(
    (data) => !data.startTime || !data.endTime || data.endTime > data.startTime,
    {
      error: 'Waktu selesai harus setelah waktu mulai',
      path: ['endTime'],
    },
  )

export type CreateCourseOfferingScheduleRequest = z.infer<
  typeof CreateCourseOfferingScheduleSchema
>
