import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { Staff } from './staff.types'
import type { StaffQueryParams } from './staff.schema'

export type GetStaffQueryResult = ActionState<null, PaginatedData<Staff>>

export async function getStaffQuery(
  httpClient: HTTPClient,
  params?: StaffQueryParams,
): Promise<GetStaffQueryResult> {
  const logger = getLogger('getStaffQuery')

  logger.debug('start get staff', { params })
  const response = await httpClient.get<Staff>('/staff', {}, params ?? {})
  if (response.error) {
    logger.debug('get staff failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get staff success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}
