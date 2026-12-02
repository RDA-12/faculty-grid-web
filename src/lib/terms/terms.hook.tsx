'use client'

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { ActionState } from '../common/types'
import type { Term } from './term.types'
import { deleteTermAction } from './terms.action'
import { getTermsQuery, type GetTermsQueryResult } from './terms.query'
import type { TermsQueryParams } from './terms.schema'
import httpClient from '../common/http-client/http-client.browser'

const TERMS_KEY = ['terms'] as const

export function useTerms(
  initialState?: GetTermsQueryResult,
  params?: TermsQueryParams,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...TERMS_KEY, params] : TERMS_KEY,
    queryFn: () => getTermsQuery(httpClient, params),
    initialData: initialState,
  })

  return {
    terms: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh: () => {
      void refetch()
    },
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
