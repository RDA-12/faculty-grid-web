import z from 'zod'
import { PaginationQuerySchema } from '../common/pagination'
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

export const UpdateRoomSchema = CreateRoomSchema

export type UpdateRoomRequest = z.infer<typeof UpdateRoomSchema>

export const RoomsQueryScheme = z
  .object({
    search: z.string().optional(),
    buildingId: z.string().optional(),
    type: z.enum(RoomType).optional(),
  })
  .and(PaginationQuerySchema)

export type RoomsQueryParams = z.input<typeof RoomsQueryScheme>
