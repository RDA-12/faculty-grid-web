'use client'

import { useCallback } from 'react'
import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { ActionState } from '../common/types'
import type { PaginatedData } from '../common/pagination'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { AcademicYear } from './academic-year.types'
import {
  createAcademicYearAction,
  deleteAcademicYearAction,
  updateAcademicYearAction,
} from './academic-years.action'
import {
  getAcademicYearByIdQuery,
  getAcademicYearsQuery,
  type GetAcademicYearsQueryResult,
} from './academic-years.query'
import type {
  AcademicYearsQueryParams,
  CreateAcademicYearRequest,
  UpdateAcademicYearRequest,
} from './academic-years.schema'
import httpClient from '../common/http-client/http-client.browser'
import type { Term } from '../terms/term.types'
import { createTermAction } from '../terms/terms.action'
import type { CreateTermInput, CreateTermRequest } from '../terms/terms.schema'

const ACADEMIC_YEARS_KEY = ['academic-years'] as const
const TERMS_KEY = ['terms'] as const

export function useAcademicYears(
  initialState?: GetAcademicYearsQueryResult,
  params?: AcademicYearsQueryParams,
  options?: QueryHookOptions<PaginatedData<AcademicYear>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...ACADEMIC_YEARS_KEY, params] : ACADEMIC_YEARS_KEY,
    queryFn: () => getAcademicYearsQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    academicYears: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useAcademicYear(
  id?: string | null,
  options?: QueryHookOptions<AcademicYear>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: [...ACADEMIC_YEARS_KEY, id],
    queryFn: () => getAcademicYearByIdQuery(httpClient, id!),
    enabled: Boolean(id),
  })

  const refresh = useCallback(() => {
    void refetch()
  }, [refetch])

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    academicYear: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export type CreateAcademicYearVariables = CreateAcademicYearRequest & {
  terms?: CreateTermInput[]
}

export type FailedTermCreation = {
  termInput: CreateTermInput
  result: ActionState<CreateTermRequest, Term>
}

export type CreateAcademicYearWithTermsData = {
  academicYear: AcademicYear
  createdTerms: Term[]
  failedTerms: FailedTermCreation[]
}

export type CreateAcademicYearResult = ActionState<
  CreateAcademicYearRequest,
  CreateAcademicYearWithTermsData
>

export function useCreateAcademicYear(
  onSettled?: (
    vars: CreateAcademicYearVariables,
    res: CreateAcademicYearResult,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-academic-year']

  const mutation = useMutation({
    mutationKey,
    mutationFn: async (
      args: CreateAcademicYearVariables,
    ): Promise<CreateAcademicYearResult> => {
      const { terms, ...academicYearInput } = args
      const academicYearRes = await createAcademicYearAction(academicYearInput)

      if (!academicYearRes.data) {
        return {
          ...(academicYearRes.error ? { error: academicYearRes.error } : {}),
          ...(academicYearRes.errors ? { errors: academicYearRes.errors } : {}),
        }
      }

      const createdTerms: Term[] = []
      const failedTerms: FailedTermCreation[] = []

      if (terms && terms.length > 0) {
        for (const termInput of terms) {
          const termRes = await createTermAction({
            academicYearId: academicYearRes.data.id,
            ...termInput,
          })
          if (termRes.data) {
            createdTerms.push(termRes.data)
          } else {
            failedTerms.push({
              termInput,
              result: termRes,
            })
          }
        }
      }

      return {
        data: {
          academicYear: academicYearRes.data,
          createdTerms,
          failedTerms,
        },
      }
    },
    onSettled: async (data, error, variables) => {
      if (data?.data) {
        await queryClient.invalidateQueries({ queryKey: ACADEMIC_YEARS_KEY })
        if (data.data.createdTerms.length > 0) {
          await queryClient.invalidateQueries({ queryKey: TERMS_KEY })
        }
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
    select: (m) => m.state.variables as CreateAcademicYearVariables,
  })

  return {
    createAcademicYear: (args: CreateAcademicYearVariables) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}

export function useDeleteAcademicYear(
  onSettled?: (vars: AcademicYear, res: ActionState<string, boolean>) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-academic-year']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (academicYear: AcademicYear) =>
      deleteAcademicYearAction(academicYear.id),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: ACADEMIC_YEARS_KEY })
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
    select: (m) => m.state.variables as AcademicYear,
  })

  return {
    deleteAcademicYear: (academicYear: AcademicYear) => {
      mutation.mutate(academicYear)
    },
    pendingDeletion,
  }
}

export type UpdateAcademicYearVariables = {
  id: string
  data: UpdateAcademicYearRequest
}

export function useUpdateAcademicYear(
  onSettled?: (
    vars: UpdateAcademicYearVariables,
    res: ActionState<UpdateAcademicYearRequest, AcademicYear>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['update-academic-year']

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ id, data }: UpdateAcademicYearVariables) =>
      updateAcademicYearAction(id, data),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: ACADEMIC_YEARS_KEY })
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
    select: (m) => m.state.variables as UpdateAcademicYearVariables,
  })

  return {
    updateAcademicYear: (id: string, data: UpdateAcademicYearRequest) => {
      mutation.mutate({ id, data })
    },
    pendingUpdate,
  }
}
