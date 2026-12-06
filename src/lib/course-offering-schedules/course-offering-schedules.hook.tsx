'use client'

import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import type { ActionState } from '../common/types'
import type { CourseOfferingSchedule } from './course-offering-schedule.types'
import { createCourseOfferingScheduleAction } from './course-offering-schedules.action'
import type { CreateCourseOfferingScheduleRequest } from './course-offering-schedules.schema'

const COURSE_OFFERING_SCHEDULES_KEY = ['course-offering-schedules'] as const

export function useCreateCourseOfferingSchedule(
  onSettled?: (
    vars: CreateCourseOfferingScheduleRequest,
    res: ActionState<
      CreateCourseOfferingScheduleRequest,
      CourseOfferingSchedule
    >,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-course-offering-schedule']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateCourseOfferingScheduleRequest) =>
      createCourseOfferingScheduleAction(args),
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

  const pendingCreation = useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: (m) => m.state.variables as CreateCourseOfferingScheduleRequest,
  })

  return {
    createCourseOfferingSchedule: (
      args: CreateCourseOfferingScheduleRequest,
    ) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}
