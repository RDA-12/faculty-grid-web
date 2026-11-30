import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { RoomsQueryParams } from './rooms.schema'
import type { Room } from './room.types'

export type GetRoomsQueryResult = ActionState<null, PaginatedData<Room>>

export async function getRoomsQuery(
  httpClient: HTTPClient,
  params?: RoomsQueryParams,
): Promise<GetRoomsQueryResult> {
  const logger = getLogger('getRoomsQuery')

  logger.debug('start get rooms', { params })
  const response = await httpClient.get<Room>('/rooms', {}, params ?? {})
  if (response.error) {
    logger.debug('get rooms failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get rooms success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}
