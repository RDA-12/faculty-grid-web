import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { UsersQueryParams } from './users.schema'
import type { User } from './user.types'

export type GetUsersQueryResult = ActionState<null, PaginatedData<User>>

export async function getUsersQuery(
  httpClient: HTTPClient,
  params?: UsersQueryParams,
): Promise<GetUsersQueryResult> {
  const logger = getLogger('getUsersQuery')

  logger.debug('start get users', { params })
  const response = await httpClient.get<User>('/users', {}, params ?? {})
  if (response.error) {
    logger.debug('get users failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get users success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}

export type GetCurrentUserQueryResult = ActionState<null, User>

export async function getCurrentUserQuery(
  httpClient: HTTPClient,
): Promise<GetCurrentUserQueryResult> {
  const logger = getLogger('getCurrentUserQuery')

  logger.debug('start get current user')
  const response = await httpClient.get<User>('/users/me', {})
  if (response.error) {
    logger.debug('get current user failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get current user success', { data: response.data })
  return {
    data: response.data,
  }
}
