'use client'

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { CreateCourseRequest, CoursesQueryParams } from './courses.schema'
import { createCourseAction, deleteCourseAction } from './courses.action'
import { getCoursesQuery, type GetCoursesQueryResult } from './courses.query'
import httpClient from '../common/http-client/http-client.browser'
import type { ActionState } from '../common/types'
import type { Course } from './course.types'

const COURSES_KEY = ['courses'] as const

export function useCourses(
  initialState?: GetCoursesQueryResult,
  params?: CoursesQueryParams,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...COURSES_KEY, params] : COURSES_KEY,
    queryFn: () => getCoursesQuery(httpClient, params),
    initialData: initialState,
  })

  return {
    courses: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh: () => {
      void refetch()
    },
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
