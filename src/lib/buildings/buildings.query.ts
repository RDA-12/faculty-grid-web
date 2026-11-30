import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { BuildingsQueryParams } from './buildings.schema'
import type { Building } from './building.types'

export type GetBuildingsQueryResult = ActionState<null, PaginatedData<Building>>

export async function getBuildingsQuery(
  httpClient: HTTPClient,
  params?: BuildingsQueryParams,
): Promise<GetBuildingsQueryResult> {
  const logger = getLogger('getBuildingsQuery')

  logger.debug('start get buildings', { params })
  const response = await httpClient.get<Building>(
    '/buildings',
    {},
    params ?? {},
  )
  if (response.error) {
    logger.debug('get buildings failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get buildings success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}
