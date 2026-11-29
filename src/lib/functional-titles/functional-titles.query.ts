import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { FunctionalTitlesQueryParams } from './functional-titles.schema'
import type { FunctionalTitle } from './functional-titles.types'

export type GetFunctionalTitlesQueryResult = ActionState<
  null,
  PaginatedData<FunctionalTitle>
>

export async function getFunctionalTitlesQuery(
  httpClient: HTTPClient,
  params?: FunctionalTitlesQueryParams,
): Promise<GetFunctionalTitlesQueryResult> {
  const logger = getLogger('getFunctionalTitlesQuery')

  logger.debug('start get functional titles', { params })
  const response = await httpClient.get<FunctionalTitle>(
    '/functional-titles',
    {},
    params ?? {},
  )
  if (response.error) {
    logger.debug('get functional titles failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get functional titles success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}
