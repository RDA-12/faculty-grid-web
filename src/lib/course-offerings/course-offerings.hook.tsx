'use client'

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  CourseOfferingsQueryParams,
  CreateCourseOfferingRequest,
} from './course-offerings.schema'
import {
  createCourseOfferingAction,
  deleteCourseOfferingAction,
} from './course-offerings.action'
import {
  getCourseOfferingsQuery,
  type GetCourseOfferingsQueryResult,
} from './course-offerings.query'
import httpClient from '../common/http-client/http-client.browser'
import type { ActionState } from '../common/types'
import type { CourseOffering } from './course-offering.types'

const COURSE_OFFERINGS_KEY = ['course-offerings'] as const

export function useCourseOfferings(
  initialState?: GetCourseOfferingsQueryResult,
  params?: CourseOfferingsQueryParams,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...COURSE_OFFERINGS_KEY, params] : COURSE_OFFERINGS_KEY,
    queryFn: () => getCourseOfferingsQuery(httpClient, params),
    initialData: initialState,
  })

  return {
    courseOfferings: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh: () => {
      void refetch()
    },
  }
}

export function useCreateCourseOffering(
  onSettled?: (
    vars: CreateCourseOfferingRequest,
    res: ActionState<CreateCourseOfferingRequest, CourseOffering>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-course-offering']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateCourseOfferingRequest) =>
      createCourseOfferingAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: COURSE_OFFERINGS_KEY })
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
    select: (m) => m.state.variables as CreateCourseOfferingRequest,
  })

  return {
    createCourseOffering: (args: CreateCourseOfferingRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}

export function useDeleteCourseOffering(
  onSettled?: (vars: CourseOffering, res: ActionState<string, boolean>) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-course-offering']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (courseOffering: CourseOffering) =>
      deleteCourseOfferingAction(courseOffering.id),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: COURSE_OFFERINGS_KEY })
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
    select: (m) => m.state.variables as CourseOffering,
  })

  return {
    deleteCourseOffering: (courseOffering: CourseOffering) => {
      mutation.mutate(courseOffering)
    },
    pendingDeletion,
  }
}
