'use client'

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  CreateLecturerRequest,
  LecturersQueryParams,
  UpdateLecturerRequest,
} from './lecturers.schema'
import {
  createLecturerAction,
  deleteLecturerAction,
  updateLecturerAction,
} from './lecturers.action'
import {
  getLecturersQuery,
  type GetLecturersQueryResult,
} from './lecturers.query'
import httpClient from '../common/http-client/http-client.browser'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { Lecturer } from './lecturer.types'

const LECTURERS_KEY = ['lecturers'] as const

export function useLecturers(
  initialState?: GetLecturersQueryResult,
  params?: LecturersQueryParams,
  options?: QueryHookOptions<PaginatedData<Lecturer>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...LECTURERS_KEY, params] : LECTURERS_KEY,
    queryFn: () => getLecturersQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    lecturers: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useCreateLecturer(
  onSettled?: (
    vars: CreateLecturerRequest,
    res: ActionState<CreateLecturerRequest, Lecturer>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-lecturer']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateLecturerRequest) => createLecturerAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: LECTURERS_KEY })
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
    select: (m) => m.state.variables as CreateLecturerRequest,
  })

  return {
    createLecturer: (args: CreateLecturerRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}

export function useDeleteLecturer(
  onSettled?: (vars: Lecturer, res: ActionState<string, boolean>) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-lecturer']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (lecturer: Lecturer) => deleteLecturerAction(lecturer.id),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: LECTURERS_KEY })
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
    select: (m) => m.state.variables as Lecturer,
  })

  return {
    deleteLecturer: (lecturer: Lecturer) => {
      mutation.mutate(lecturer)
    },
    pendingDeletion,
  }
}

export type UpdateLecturerVariables = {
  id: string
  data: UpdateLecturerRequest
}

export function useUpdateLecturer(
  onSettled?: (
    vars: UpdateLecturerVariables,
    res: ActionState<UpdateLecturerRequest, Lecturer>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['update-lecturer']

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ id, data }: UpdateLecturerVariables) =>
      updateLecturerAction(id, data),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: LECTURERS_KEY })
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
    select: (m) => m.state.variables as UpdateLecturerVariables,
  })

  return {
    updateLecturer: (id: string, data: UpdateLecturerRequest) => {
      mutation.mutate({ id, data })
    },
    pendingUpdate,
  }
}
