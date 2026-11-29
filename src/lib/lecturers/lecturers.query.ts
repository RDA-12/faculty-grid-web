import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { LecturersQueryParams } from './lecturers.schema'
import type { Lecturer } from './lecturer.types'

export type GetLecturersQueryResult = ActionState<null, PaginatedData<Lecturer>>

export async function getLecturersQuery(
  httpClient: HTTPClient,
  params?: LecturersQueryParams,
): Promise<GetLecturersQueryResult> {
  const logger = getLogger('getLecturersQuery')

  logger.debug('start get lecturers', { params })
  const response = await httpClient.get<Lecturer>(
    '/lecturers',
    {},
    params ?? {},
  )
  if (response.error) {
    logger.debug('get lecturers failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get lecturers success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}
