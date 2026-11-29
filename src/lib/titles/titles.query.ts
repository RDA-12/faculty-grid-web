import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { TitlesQueryParams } from './titles.schema'
import type { Title } from './titles.types'

export type GetTitlesQueryResult = ActionState<null, PaginatedData<Title>>

export async function getTitlesQuery(
  httpClient: HTTPClient,
  params?: TitlesQueryParams,
): Promise<GetTitlesQueryResult> {
  const logger = getLogger('getTitlesQuery')

  logger.debug('start get titles', { params })
  const response = await httpClient.get<Title>('/titles', {}, params ?? {})
  if (response.error) {
    logger.debug('get titles failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get titles success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}
