'use client'

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  CreateTitleRequest,
  TitlesQueryParams,
  UpdateTitleRequest,
} from './titles.schema'
import {
  createTitleAction,
  deleteTitleAction,
  updateTitleAction,
} from './titles.action'
import { getTitlesQuery, type GetTitlesQueryResult } from './titles.query'
import httpClient from '../common/http-client/http-client.browser'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { Title } from './titles.types'

const TITLES_KEY = ['titles'] as const

export function useTitles(
  initialState?: GetTitlesQueryResult,
  params?: TitlesQueryParams,
  options?: QueryHookOptions<PaginatedData<Title>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...TITLES_KEY, params] : TITLES_KEY,
    queryFn: () => getTitlesQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    titles: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useCreateTitle(
  onSettled?: (
    vars: CreateTitleRequest,
    res: ActionState<CreateTitleRequest, Title>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-title']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateTitleRequest) => createTitleAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: TITLES_KEY })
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
    select: (m) => m.state.variables as CreateTitleRequest,
  })

  return {
    createTitle: (args: CreateTitleRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}

export function useDeleteTitle(
  onSettled?: (vars: Title, res: ActionState<string, boolean>) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-title']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (title: Title) => deleteTitleAction(title.id),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: TITLES_KEY })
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
    select: (m) => m.state.variables as Title,
  })

  return {
    deleteTitle: (title: Title) => {
      mutation.mutate(title)
    },
    pendingDeletion,
  }
}

export type UpdateTitleVariables = {
  id: string
  data: UpdateTitleRequest
}

export function useUpdateTitle(
  onSettled?: (
    vars: UpdateTitleVariables,
    res: ActionState<UpdateTitleRequest, Title>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['update-title']

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ id, data }: UpdateTitleVariables) =>
      updateTitleAction(id, data),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: TITLES_KEY })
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
    select: (m) => m.state.variables as UpdateTitleVariables,
  })

  return {
    updateTitle: (id: string, data: UpdateTitleRequest) => {
      mutation.mutate({ id, data })
    },
    pendingUpdate,
  }
}
