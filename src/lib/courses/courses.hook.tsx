'use client'

import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import type { CreateCourseRequest } from './courses.schema'
import { createCourseAction } from './courses.action'
import type { ActionState } from '../common/types'
import type { Course } from './course.types'

const COURSES_KEY = ['courses'] as const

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
