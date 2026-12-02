import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { TermsQueryParams } from './terms.schema'
import type { Term } from './term.types'

export type GetTermsQueryResult = ActionState<null, PaginatedData<Term>>

export async function getTermsQuery(
  httpClient: HTTPClient,
  params?: TermsQueryParams,
): Promise<GetTermsQueryResult> {
  const logger = getLogger('getTermsQuery')

  logger.debug('start get terms', { params })
  const response = await httpClient.get<Term>('/terms', {}, params ?? {})
  if (response.error) {
    logger.debug('get terms failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get terms success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}

export type GetTermByIdQueryResult = ActionState<null, Term>

export async function getTermByIdQuery(
  httpClient: HTTPClient,
  id: string,
): Promise<GetTermByIdQueryResult> {
  const logger = getLogger('getTermByIdQuery')

  logger.debug('start get term by id', { id })
  const response = await httpClient.get<Term>(`/terms/${id}`, {})
  if (response.error) {
    logger.debug('get term by id failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get term by id success', { data: response.data })
  return {
    data: response.data,
  }
}
