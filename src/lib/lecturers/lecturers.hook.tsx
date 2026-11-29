'use client'

import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import type { CreateLecturerRequest } from './lecturers.schema'
import { createLecturerAction } from './lecturers.action'
import type { ActionState } from '../common/types'
import type { Lecturer } from './lecturer.types'

const LECTURERS_KEY = ['lecturers'] as const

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
