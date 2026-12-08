'use client'

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import httpClient from '../common/http-client/http-client.browser'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { Staff } from './staff.types'
import { createStaffAction } from './staff.action'
import { getStaffQuery, type GetStaffQueryResult } from './staff.query'
import type { CreateStaffRequest, StaffQueryParams } from './staff.schema'

const STAFF_KEY = ['staff'] as const

export function useStaff(
  initialState?: GetStaffQueryResult,
  params?: StaffQueryParams,
  options?: QueryHookOptions<PaginatedData<Staff>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...STAFF_KEY, params] : STAFF_KEY,
    queryFn: () => getStaffQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    staff: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useCreateStaff(
  onSettled?: (
    vars: CreateStaffRequest,
    res: ActionState<CreateStaffRequest, Staff>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-staff']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateStaffRequest) => createStaffAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error && !data.errors) {
        await queryClient.invalidateQueries({ queryKey: STAFF_KEY })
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
    select: (m) => m.state.variables as CreateStaffRequest,
  })

  return {
    createStaff: (args: CreateStaffRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}
