import z from 'zod'

export const CreateFunctionalTitleSchema = z.object({
  name: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
})

export type CreateFunctionalTitleRequest = z.infer<
  typeof CreateFunctionalTitleSchema
>
