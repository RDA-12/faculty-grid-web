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

export type GetFunctionalTitleByIdQueryResult = ActionState<
  null,
  FunctionalTitle
>

export async function getFunctionalTitleByIdQuery(
  httpClient: HTTPClient,
  id: string,
): Promise<GetFunctionalTitleByIdQueryResult> {
  const logger = getLogger('getFunctionalTitleByIdQuery')

  logger.debug('start get functional title by id', { id })
  const response = await httpClient.get<FunctionalTitle>(
    `/functional-titles/${id}`,
    {},
  )
  if (response.error) {
    logger.debug('get functional title by id failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get functional title by id success', { data: response.data })
  return {
    data: response.data,
  }
}
