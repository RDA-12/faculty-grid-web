'use client'

import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import type { CreateCourseOfferingRequest } from './course-offerings.schema'
import { createCourseOfferingAction } from './course-offerings.action'
import type { ActionState } from '../common/types'
import type { CourseOffering } from './course-offering.types'

const COURSE_OFFERINGS_KEY = ['course-offerings'] as const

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
