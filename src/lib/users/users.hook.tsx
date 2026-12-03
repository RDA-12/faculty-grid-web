'use client'

import { useQuery } from '@tanstack/react-query'
import type { UsersQueryParams } from './users.schema'
import { getUsersQuery, type GetUsersQueryResult } from './users.query'
import httpClient from '../common/http-client/http-client.browser'
import type { PaginatedData } from '../common/pagination'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { User } from './user.types'

const USERS_KEY = ['users'] as const

export function useUsers(
  initialState?: GetUsersQueryResult,
  params?: UsersQueryParams,
  options?: QueryHookOptions<PaginatedData<User>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...USERS_KEY, params] : USERS_KEY,
    queryFn: () => getUsersQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    users: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}
