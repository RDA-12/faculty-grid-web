'use client'

import { useCallback } from 'react'
import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  CreateRankRequest,
  RanksQueryParams,
  UpdateRankRequest,
} from './rank.schema'
import {
  createRankAction,
  deleteRankAction,
  updateRankAction,
} from './rank.action'
import {
  getRankByIdQuery,
  getRanksQuery,
  type GetRanksQueryResult,
} from './rank.query'
import httpClient from '../common/http-client/http-client.browser'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { Rank } from './rank.types'

const RANKS_KEY = ['ranks'] as const

export function useRanks(
  initialState?: GetRanksQueryResult,
  params?: RanksQueryParams,
  options?: QueryHookOptions<PaginatedData<Rank>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...RANKS_KEY, params] : RANKS_KEY,
    queryFn: () => getRanksQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    ranks: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useRank(id?: string | null, options?: QueryHookOptions<Rank>) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: [...RANKS_KEY, id],
    queryFn: () => getRankByIdQuery(httpClient, id!),
    enabled: Boolean(id),
  })

  const refresh = useCallback(() => {
    void refetch()
  }, [refetch])

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    rank: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useCreateRank(
  onSettled?: (
    vars: CreateRankRequest,
    res: ActionState<CreateRankRequest, Rank>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-rank']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateRankRequest) => createRankAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: RANKS_KEY })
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
    select: (m) => m.state.variables as CreateRankRequest,
  })

  return {
    createRank: (args: CreateRankRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}

export function useDeleteRank(
  onSettled?: (vars: Rank, res: ActionState<string, boolean>) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-rank']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (rank: Rank) => deleteRankAction(rank.id),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: RANKS_KEY })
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
    select: (m) => m.state.variables as Rank,
  })

  return {
    deleteRank: (rank: Rank) => {
      mutation.mutate(rank)
    },
    pendingDeletion,
  }
}

export type UpdateRankVariables = {
  id: string
  data: UpdateRankRequest
}

export function useUpdateRank(
  onSettled?: (
    vars: UpdateRankVariables,
    res: ActionState<UpdateRankRequest, Rank>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['update-rank']

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ id, data }: UpdateRankVariables) =>
      updateRankAction(id, data),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: RANKS_KEY })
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
    select: (m) => m.state.variables as UpdateRankVariables,
  })

  return {
    updateRank: (id: string, data: UpdateRankRequest) => {
      mutation.mutate({ id, data })
    },
    pendingUpdate,
  }
}
