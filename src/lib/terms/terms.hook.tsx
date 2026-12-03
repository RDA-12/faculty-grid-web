'use client'

import { useCallback } from 'react'
import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { ActionState } from '../common/types'
import type { Term } from './term.types'
import {
  createTermAction,
  deleteTermAction,
  updateTermAction,
} from './terms.action'
import {
  getTermByIdQuery,
  getTermsQuery,
  type GetTermsQueryResult,
} from './terms.query'
import type {
  CreateTermRequest,
  TermsQueryParams,
  UpdateTermRequest,
} from './terms.schema'
import httpClient from '../common/http-client/http-client.browser'
import type { PaginatedData } from '../common/pagination'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'

const TERMS_KEY = ['terms'] as const

export function useTerms(
  initialState?: GetTermsQueryResult,
  params?: TermsQueryParams,
  options?: QueryHookOptions<PaginatedData<Term>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...TERMS_KEY, params] : TERMS_KEY,
    queryFn: () => getTermsQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    terms: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useTerm(id?: string | null, options?: QueryHookOptions<Term>) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: [...TERMS_KEY, id],
    queryFn: () => getTermByIdQuery(httpClient, id!),
    enabled: Boolean(id),
  })

  const refresh = useCallback(() => {
    void refetch()
  }, [refetch])

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    term: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useCreateTerm(
  onSettled?: (
    vars: CreateTermRequest,
    res: ActionState<CreateTermRequest, Term>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-term']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateTermRequest) => createTermAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: TERMS_KEY })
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
    select: (m) => m.state.variables as CreateTermRequest,
  })

  return {
    createTerm: (args: CreateTermRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}

export function useDeleteTerm(
  onSettled?: (vars: Term, res: ActionState<string, boolean>) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-term']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (term: Term) => deleteTermAction(term.id),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: TERMS_KEY })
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
    select: (m) => m.state.variables as Term,
  })

  return {
    deleteTerm: (term: Term) => {
      mutation.mutate(term)
    },
    pendingDeletion,
  }
}

export type UpdateTermVariables = {
  id: string
  data: UpdateTermRequest
}

export function useUpdateTerm(
  onSettled?: (
    vars: UpdateTermVariables,
    res: ActionState<UpdateTermRequest, Term>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['update-term']

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ id, data }: UpdateTermVariables) =>
      updateTermAction(id, data),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: TERMS_KEY })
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
    select: (m) => m.state.variables as UpdateTermVariables,
  })

  return {
    updateTerm: (id: string, data: UpdateTermRequest) => {
      mutation.mutate({ id, data })
    },
    pendingUpdate,
  }
}
