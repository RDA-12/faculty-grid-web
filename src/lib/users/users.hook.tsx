'use client'

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { CreateUserRequest, UsersQueryParams } from './users.schema'
import { createUserAction } from './users.action'
import {
  getCurrentUserQuery,
  getUsersQuery,
  type GetCurrentUserQueryResult,
  type GetUsersQueryResult,
} from './users.query'
import httpClient from '../common/http-client/http-client.browser'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { User } from './user.types'

const USERS_KEY = ['users'] as const
const CURRENT_USER_KEY = ['current-user'] as const

export function useCurrentUser(
  initialState?: GetCurrentUserQueryResult,
  options?: QueryHookOptions<User>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: CURRENT_USER_KEY,
    queryFn: () => getCurrentUserQuery(httpClient),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    user: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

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

export function useCreateUser(
  onSettled?: (
    vars: CreateUserRequest,
    res: ActionState<CreateUserRequest, User>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-user']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateUserRequest) => createUserAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: USERS_KEY })
      }
      if (!onSettled) return
      if (data) onSettled(variables, data)
      if (error) {
        onSettled(variables, {
          error: { status: 500, title: 'Internal error', detail: `${error}` },
        })
      }
    },
  })

  const pendingCreation = useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: (m) => m.state.variables as CreateUserRequest,
  })

  return {
    createUser: (args: CreateUserRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}
