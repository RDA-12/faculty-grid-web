'use client'

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  CreateFunctionalTitleRequest,
  FunctionalTitlesQueryParams,
} from './functional-titles.schema'
import {
  createFunctionalTitleAction,
  deleteFunctionalTitleAction,
} from './functional-titles.action'
import {
  getFunctionalTitlesQuery,
  type GetFunctionalTitlesQueryResult,
} from './functional-titles.query'
import httpClient from '../common/http-client/http-client.browser'
import type { ActionState } from '../common/types'
import type { FunctionalTitle } from './functional-titles.types'

const FUNCTIONAL_TITLES_KEY = ['functional-titles'] as const

export function useFunctionalTitles(
  initialState?: GetFunctionalTitlesQueryResult,
  params?: FunctionalTitlesQueryParams,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params
      ? [...FUNCTIONAL_TITLES_KEY, params]
      : FUNCTIONAL_TITLES_KEY,
    queryFn: () => getFunctionalTitlesQuery(httpClient, params),
    initialData: initialState,
  })

  return {
    functionalTitles: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh: () => {
      void refetch()
    },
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
