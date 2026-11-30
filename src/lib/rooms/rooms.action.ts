import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import { CreateRoomRequest, CreateRoomSchema } from './rooms.schema'
import { Room } from './room.types'
import httpClient from '../common/http-client/http-client.browser'

export async function createRoomAction(
  args: CreateRoomRequest,
): Promise<ActionState<CreateRoomRequest, Room>> {
  const logger = getLogger('createRoomAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateRoomSchema.safeParse({
    buildingId: args.buildingId,
    name: args.name,
    type: args.type,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start creating new room')
  const response = await httpClient.post<Room>('/rooms', {
    json: data,
  })

  if (response.error) {
    logger.debug('create room failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('room created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteRoomAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteRoomAction')

  logger.debug('start deleting a room', { id })
  const response = await httpClient.delete(`/rooms/${id}`, {})

  if (response?.error) {
    logger.debug('delete room failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete room success', { data: response.data })
  return {
    data: true,
  }
}
