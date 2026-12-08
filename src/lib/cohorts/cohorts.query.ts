import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { Cohort } from './cohort.types'
import type { CohortsQueryParams } from './cohorts.schema'

export type GetCohortsQueryResult = ActionState<null, PaginatedData<Cohort>>

export async function getCohortsQuery(
  httpClient: HTTPClient,
  params?: CohortsQueryParams,
): Promise<GetCohortsQueryResult> {
  const logger = getLogger('getCohortsQuery')

  logger.debug('start get cohorts', { params })
  const response = await httpClient.get<Cohort>('/cohorts', {}, params ?? {})
  if (response.error) {
    logger.debug('get cohorts failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get cohorts success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}
