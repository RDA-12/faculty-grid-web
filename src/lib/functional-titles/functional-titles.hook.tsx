'use client'

import { useCallback } from 'react'
import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  CreateFunctionalTitleRequest,
  FunctionalTitlesQueryParams,
  UpdateFunctionalTitleRequest,
} from './functional-titles.schema'
import {
  createFunctionalTitleAction,
  deleteFunctionalTitleAction,
  updateFunctionalTitleAction,
} from './functional-titles.action'
import {
  getFunctionalTitleByIdQuery,
  getFunctionalTitlesQuery,
  type GetFunctionalTitlesQueryResult,
} from './functional-titles.query'
import httpClient from '../common/http-client/http-client.browser'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { FunctionalTitle } from './functional-titles.types'

const FUNCTIONAL_TITLES_KEY = ['functional-titles'] as const

export function useFunctionalTitles(
  initialState?: GetFunctionalTitlesQueryResult,
  params?: FunctionalTitlesQueryParams,
  options?: QueryHookOptions<PaginatedData<FunctionalTitle>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params
      ? [...FUNCTIONAL_TITLES_KEY, params]
      : FUNCTIONAL_TITLES_KEY,
    queryFn: () => getFunctionalTitlesQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    functionalTitles: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useFunctionalTitle(
  id?: string | null,
  options?: QueryHookOptions<FunctionalTitle>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: [...FUNCTIONAL_TITLES_KEY, id],
    queryFn: () => getFunctionalTitleByIdQuery(httpClient, id!),
    enabled: Boolean(id),
  })

  const refresh = useCallback(() => {
    void refetch()
  }, [refetch])

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    functionalTitle: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useCreateFunctionalTitle(
  onSettled?: (
    vars: CreateFunctionalTitleRequest,
    res: ActionState<CreateFunctionalTitleRequest, FunctionalTitle>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-functional-title']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateFunctionalTitleRequest) =>
      createFunctionalTitleAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: FUNCTIONAL_TITLES_KEY })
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
    select: (m) => m.state.variables as CreateFunctionalTitleRequest,
  })

  return {
    createFunctionalTitle: (args: CreateFunctionalTitleRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}

export function useDeleteFunctionalTitle(
  onSettled?: (
    vars: FunctionalTitle,
    res: ActionState<string, boolean>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-functional-title']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (functionalTitle: FunctionalTitle) =>
      deleteFunctionalTitleAction(functionalTitle.id),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: FUNCTIONAL_TITLES_KEY })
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
    select: (m) => m.state.variables as FunctionalTitle,
  })

  return {
    deleteFunctionalTitle: (functionalTitle: FunctionalTitle) => {
      mutation.mutate(functionalTitle)
    },
    pendingDeletion,
  }
}

export type UpdateFunctionalTitleVariables = {
  id: string
  data: UpdateFunctionalTitleRequest
}

export function useUpdateFunctionalTitle(
  onSettled?: (
    vars: UpdateFunctionalTitleVariables,
    res: ActionState<UpdateFunctionalTitleRequest, FunctionalTitle>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['update-functional-title']

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ id, data }: UpdateFunctionalTitleVariables) =>
      updateFunctionalTitleAction(id, data),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: FUNCTIONAL_TITLES_KEY })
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
    select: (m) => m.state.variables as UpdateFunctionalTitleVariables,
  })

  return {
    updateFunctionalTitle: (id: string, data: UpdateFunctionalTitleRequest) => {
      mutation.mutate({ id, data })
    },
    pendingUpdate,
  }
}
