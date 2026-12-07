'use client'

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import httpClient from '../common/http-client/http-client.browser'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { CourseOffering } from '../course-offerings/course-offering.types'
import { createCourseOfferingAction } from '../course-offerings/course-offerings.action'
import type { CreateCourseOfferingRequest } from '../course-offerings/course-offerings.schema'
import type { CourseOfferingSchedule } from './course-offering-schedule.types'
import {
  createCourseOfferingScheduleAction,
  deleteCourseOfferingScheduleAction,
  updateCourseOfferingScheduleAction,
} from './course-offering-schedules.action'
import {
  getCourseOfferingSchedulesQuery,
  type GetCourseOfferingSchedulesQueryResult,
} from './course-offering-schedules.query'
import type {
  CourseOfferingSchedulesQueryParams,
  CreateCourseOfferingScheduleRequest,
  UpdateCourseOfferingScheduleRequest,
} from './course-offering-schedules.schema'

const COURSE_OFFERING_SCHEDULES_KEY = ['course-offering-schedules'] as const
const COURSE_OFFERINGS_KEY = ['course-offerings'] as const

export function useCourseOfferingSchedules(
  initialState?: GetCourseOfferingSchedulesQueryResult,
  params?: CourseOfferingSchedulesQueryParams,
  options?: QueryHookOptions<PaginatedData<CourseOfferingSchedule>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params
      ? [...COURSE_OFFERING_SCHEDULES_KEY, params]
      : COURSE_OFFERING_SCHEDULES_KEY,
    queryFn: () => getCourseOfferingSchedulesQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    courseOfferingSchedules: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export type CreateCourseOfferingScheduleVariables =
  | CreateCourseOfferingScheduleRequest
  | (Omit<CreateCourseOfferingScheduleRequest, 'courseOfferingId'> & {
      newCourseOffering: CreateCourseOfferingRequest
    })

export type CreateCourseOfferingScheduleResult = ActionState<
  CreateCourseOfferingScheduleRequest,
  CourseOfferingSchedule
> & {
  createdCourseOffering?: CourseOffering
}

export function useCreateCourseOfferingSchedule(
  onSettled?: (
    vars: CreateCourseOfferingScheduleVariables,
    res: CreateCourseOfferingScheduleResult,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-course-offering-schedule']

  const mutation = useMutation({
    mutationKey,
    mutationFn: async (
      args: CreateCourseOfferingScheduleVariables,
    ): Promise<CreateCourseOfferingScheduleResult> => {
      if ('newCourseOffering' in args) {
        const { newCourseOffering, ...scheduleInput } = args
        const offeringRes = await createCourseOfferingAction(newCourseOffering)

        if (!offeringRes.data) {
          return offeringRes.error ? { error: offeringRes.error } : {}
        }

        const scheduleRes = await createCourseOfferingScheduleAction({
          courseOfferingId: offeringRes.data.id,
          ...scheduleInput,
        })

        return {
          ...scheduleRes,
          createdCourseOffering: offeringRes.data,
        }
      }

      return createCourseOfferingScheduleAction(args)
    },
    onSettled: async (data, error, variables) => {
      if (data?.createdCourseOffering) {
        await queryClient.invalidateQueries({ queryKey: COURSE_OFFERINGS_KEY })
      }
      if (data && !data.error && !data.errors) {
        await queryClient.invalidateQueries({
          queryKey: COURSE_OFFERING_SCHEDULES_KEY,
        })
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
    select: (m) => m.state.variables as CreateCourseOfferingScheduleVariables,
  })

  return {
    createCourseOfferingSchedule: (
      args: CreateCourseOfferingScheduleVariables,
    ) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}

export function useDeleteCourseOfferingSchedule(
  onSettled?: (
    vars: CourseOfferingSchedule,
    res: ActionState<string, boolean>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-course-offering-schedule']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (schedule: CourseOfferingSchedule) =>
      deleteCourseOfferingScheduleAction(schedule.id),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({
          queryKey: COURSE_OFFERING_SCHEDULES_KEY,
        })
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
    select: (m) => m.state.variables as CourseOfferingSchedule,
  })

  return {
    deleteCourseOfferingSchedule: (schedule: CourseOfferingSchedule) => {
      mutation.mutate(schedule)
    },
    pendingDeletion,
  }
}

export type UpdateCourseOfferingScheduleVariables = {
  id: string
  data: UpdateCourseOfferingScheduleRequest
}

export function useUpdateCourseOfferingSchedule(
  onSettled?: (
    vars: UpdateCourseOfferingScheduleVariables,
    res: ActionState<
      UpdateCourseOfferingScheduleRequest,
      CourseOfferingSchedule
    >,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['update-course-offering-schedule']

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ id, data }: UpdateCourseOfferingScheduleVariables) =>
      updateCourseOfferingScheduleAction(id, data),
    onSettled: async (data, error, variables) => {
      if (data && !data.error && !data.errors) {
        await queryClient.invalidateQueries({
          queryKey: COURSE_OFFERING_SCHEDULES_KEY,
        })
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
    select: (m) => m.state.variables as UpdateCourseOfferingScheduleVariables,
  })

  return {
    updateCourseOfferingSchedule: (
      id: string,
      data: UpdateCourseOfferingScheduleRequest,
    ) => {
      mutation.mutate({ id, data })
    },
    pendingUpdate,
  }
}
