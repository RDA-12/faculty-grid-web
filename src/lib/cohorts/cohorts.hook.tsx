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
import type { Cohort } from './cohort.types'
import {
  createCohortAction,
  deleteCohortAction,
  updateCohortAction,
} from './cohorts.action'
import { getCohortsQuery, type GetCohortsQueryResult } from './cohorts.query'
import type {
  CohortsQueryParams,
  CreateCohortRequest,
  UpdateCohortRequest,
} from './cohorts.schema'

const COHORTS_KEY = ['cohorts'] as const

export function useCohorts(
  initialState?: GetCohortsQueryResult,
  params?: CohortsQueryParams,
  options?: QueryHookOptions<PaginatedData<Cohort>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...COHORTS_KEY, params] : COHORTS_KEY,
    queryFn: () => getCohortsQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    cohorts: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useCreateCohort(
  onSettled?: (
    vars: CreateCohortRequest,
    res: ActionState<CreateCohortRequest, Cohort>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-cohort']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateCohortRequest) => createCohortAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error && !data.errors) {
        await queryClient.invalidateQueries({ queryKey: COHORTS_KEY })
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
    select: (m) => m.state.variables as CreateCohortRequest,
  })

  return {
    createCohort: (args: CreateCohortRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}

export function useDeleteCohort(
  onSettled?: (vars: Cohort, res: ActionState<string, boolean>) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-cohort']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (cohort: Cohort) => deleteCohortAction(cohort.id),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: COHORTS_KEY })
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

  const pendingDeletion = useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: (m) => m.state.variables as Cohort,
  })

  return {
    deleteCohort: (cohort: Cohort) => {
      mutation.mutate(cohort)
    },
    pendingDeletion,
  }
}

export type UpdateCohortVariables = {
  id: string
  data: UpdateCohortRequest
}

export function useUpdateCohort(
  onSettled?: (
    vars: UpdateCohortVariables,
    res: ActionState<UpdateCohortRequest, Cohort>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['update-cohort']

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ id, data }: UpdateCohortVariables) =>
      updateCohortAction(id, data),
    onSettled: async (data, error, variables) => {
      if (data && !data.error && !data.errors) {
        await queryClient.invalidateQueries({ queryKey: COHORTS_KEY })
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

  const pendingUpdate = useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: (m) => m.state.variables as UpdateCohortVariables,
  })

  return {
    updateCohort: (id: string, data: UpdateCohortRequest) => {
      mutation.mutate({ id, data })
    },
    pendingUpdate,
  }
}
