'use client'

import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import type { ActionState } from '../common/types'
import type { CourseOffering } from '../course-offerings/course-offering.types'
import { createCourseOfferingAction } from '../course-offerings/course-offerings.action'
import type { CreateCourseOfferingRequest } from '../course-offerings/course-offerings.schema'
import type { CourseOfferingSchedule } from './course-offering-schedule.types'
import { createCourseOfferingScheduleAction } from './course-offering-schedules.action'
import type { CreateCourseOfferingScheduleRequest } from './course-offering-schedules.schema'

const COURSE_OFFERING_SCHEDULES_KEY = ['course-offering-schedules'] as const
const COURSE_OFFERINGS_KEY = ['course-offerings'] as const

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
