'use client'

import { useQuery } from '@tanstack/react-query'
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
