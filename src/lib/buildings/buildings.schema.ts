import z from 'zod'

export const CreateBuildingSchema = z.object({
  name: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
})

export type CreateBuildingRequest = z.infer<typeof CreateBuildingSchema>
