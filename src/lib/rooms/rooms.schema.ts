import z from 'zod'
import { RoomType } from './room.types'

export const CreateRoomSchema = z.object({
  buildingId: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  name: z
    .string({ error: 'Form tidak valid' })
    .min(1, { error: 'Wajib diisi' }),
  type: z.enum(RoomType, {
    error: 'Wajib diisi',
  }),
})

export type CreateRoomRequest = z.infer<typeof CreateRoomSchema>
