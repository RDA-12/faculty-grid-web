'use client'

import { useCallback } from 'react'
import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  CreateCourseRequest,
  CoursesQueryParams,
  UpdateCourseRequest,
} from './courses.schema'
import {
  createCourseAction,
  deleteCourseAction,
  updateCourseAction,
} from './courses.action'
import {
  getCourseByIdQuery,
  getCoursesQuery,
  type GetCoursesQueryResult,
} from './courses.query'
import httpClient from '../common/http-client/http-client.browser'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { Course } from './course.types'

const COURSES_KEY = ['courses'] as const

export function useCourses(
  initialState?: GetCoursesQueryResult,
  params?: CoursesQueryParams,
  options?: QueryHookOptions<PaginatedData<Course>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...COURSES_KEY, params] : COURSES_KEY,
    queryFn: () => getCoursesQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    courses: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useCourse(
  id?: string | null,
  options?: QueryHookOptions<Course>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: [...COURSES_KEY, id],
    queryFn: () => getCourseByIdQuery(httpClient, id!),
    enabled: Boolean(id),
  })

  const refresh = useCallback(() => {
    void refetch()
  }, [refetch])

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    course: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useCreateCourse(
  onSettled?: (
    vars: CreateCourseRequest,
    res: ActionState<CreateCourseRequest, Course>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-course']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateCourseRequest) => createCourseAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: COURSES_KEY })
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
    select: (m) => m.state.variables as CreateCourseRequest,
  })

  return {
    createCourse: (args: CreateCourseRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}

export type UpdateCourseVariables = {
  id: string
  data: UpdateCourseRequest
}

export function useUpdateCourse(
  onSettled?: (
    vars: UpdateCourseVariables,
    res: ActionState<UpdateCourseRequest, Course>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['update-course']

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ id, data }: UpdateCourseVariables) =>
      updateCourseAction(id, data),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: COURSES_KEY })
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
    select: (m) => m.state.variables as UpdateCourseVariables,
  })

  return {
    updateCourse: (id: string, data: UpdateCourseRequest) => {
      mutation.mutate({ id, data })
    },
    pendingUpdate,
  }
}

export function useDeleteCourse(
  onSettled?: (vars: Course, res: ActionState<string, boolean>) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-course']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (course: Course) => deleteCourseAction(course.id),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: COURSES_KEY })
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
    select: (m) => m.state.variables as Course,
  })

  return {
    deleteCourse: (course: Course) => {
      mutation.mutate(course)
    },
    pendingDeletion,
  }
}
