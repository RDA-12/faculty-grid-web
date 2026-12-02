'use client'

import { useCallback } from 'react'
import {
  useQuery,
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  CreateProgramRequest,
  ProgramsQueryParams,
  UpdateProgramRequest,
} from './programs.schema'
import {
  getProgramByIdQuery,
  getProgramsQuery,
  type GetProgramsQueryResult,
} from './programs.query'
import httpClient from '../common/http-client/http-client.browser'
import {
  createProgramAction,
  deleteProgramAction,
  updateProgramAction,
} from './programs.action'
import type { ActionState } from '../common/types'
import type { PaginatedData } from '../common/pagination'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { Program } from './program.types'

const PROGRAMS_KEY = ['programs'] as const

export function usePrograms(
  initialState?: GetProgramsQueryResult,
  params?: ProgramsQueryParams,
  options?: QueryHookOptions<PaginatedData<Program>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...PROGRAMS_KEY, params] : PROGRAMS_KEY,
    queryFn: () => getProgramsQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    programs: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useProgram(
  id?: string | null,
  options?: QueryHookOptions<Program>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: [...PROGRAMS_KEY, id],
    queryFn: () => getProgramByIdQuery(httpClient, id!),
    enabled: Boolean(id),
  })

  const refresh = useCallback(() => {
    void refetch()
  }, [refetch])

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    program: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useCreateProgram(
  onSettled?: (
    vars: CreateProgramRequest,
    res: ActionState<CreateProgramRequest, Program>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-program']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateProgramRequest) => createProgramAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: PROGRAMS_KEY })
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
    select: (m) => m.state.variables as CreateProgramRequest,
  })

  return {
    createProgram: (args: CreateProgramRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}

export function useDeleteProgram(
  onSettled?: (vars: Program, res: ActionState<string, boolean>) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-program']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (program: Program) => deleteProgramAction(program.id),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: PROGRAMS_KEY })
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
    select: (m) => m.state.variables as Program,
  })

  return {
    deleteProgram: (program: Program) => {
      mutation.mutate(program)
    },
    pendingDeletion,
  }
}

export type UpdateProgramVariables = {
  id: string
  data: UpdateProgramRequest
}

export function useUpdateProgram(
  onSettled?: (
    vars: UpdateProgramVariables,
    res: ActionState<UpdateProgramRequest, Program>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['update-program']

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ id, data }: UpdateProgramVariables) =>
      updateProgramAction(id, data),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: PROGRAMS_KEY })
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
    select: (m) => m.state.variables as UpdateProgramVariables,
  })

  return {
    updateProgram: (id: string, data: UpdateProgramRequest) => {
      mutation.mutate({ id, data })
    },
    pendingUpdate,
  }
}
