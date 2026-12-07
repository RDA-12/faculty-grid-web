import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'
import { CreateCourseOfferingSchema } from '../course-offerings/course-offerings.schema'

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

export const UpdateCourseOfferingScheduleSchema =
  CreateCourseOfferingScheduleSchema

export type UpdateCourseOfferingScheduleRequest = z.infer<
  typeof UpdateCourseOfferingScheduleSchema
>

const ScheduleFieldsSchema = z
  .object({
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

const SelectCourseOfferingBranchSchema = z.object({
  createNewCourseOffering: z.literal(false),
  courseOfferingId: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  newCourseOffering: z.object({
    termId: z.string({ error: 'Form tidak valid' }),
    courseId: z.string({ error: 'Form tidak valid' }),
    name: z.string({ error: 'Form tidak valid' }),
  }),
})

const CreateNewCourseOfferingBranchSchema = z.object({
  createNewCourseOffering: z.literal(true),
  courseOfferingId: z.string({ error: 'Form tidak valid' }),
  newCourseOffering: CreateCourseOfferingSchema,
})

export const CreateCourseOfferingScheduleFormSchema = z
  .discriminatedUnion('createNewCourseOffering', [
    SelectCourseOfferingBranchSchema,
    CreateNewCourseOfferingBranchSchema,
  ])
  .and(ScheduleFieldsSchema)

export type CreateCourseOfferingScheduleFormValues = z.infer<
  typeof CreateCourseOfferingScheduleFormSchema
>

export const CourseOfferingSchedulesQueryScheme = z
  .object({
    search: z.string().optional(),
    courseOfferingId: z.string().optional(),
    lecturerId: z.string().optional(),
    roomId: z.string().optional(),
    termId: z.string().optional(),
    dateFrom: z.iso.date({ error: 'Format tanggal tidak valid' }).optional(),
    dateTo: z.iso.date({ error: 'Format tanggal tidak valid' }).optional(),
  })
  .and(PaginationQuerySchema)

export type CourseOfferingSchedulesQueryParams = z.input<
  typeof CourseOfferingSchedulesQueryScheme
>
