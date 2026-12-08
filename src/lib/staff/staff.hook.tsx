'use client'

import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import type { ActionState } from '../common/types'
import type { Staff } from './staff.types'
import { createStaffAction } from './staff.action'
import type { CreateStaffRequest } from './staff.schema'

const STAFF_KEY = ['staff'] as const

export function useCreateStaff(
  onSettled?: (
    vars: CreateStaffRequest,
    res: ActionState<CreateStaffRequest, Staff>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-staff']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateStaffRequest) => createStaffAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error && !data.errors) {
        await queryClient.invalidateQueries({ queryKey: STAFF_KEY })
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
    select: (m) => m.state.variables as CreateStaffRequest,
  })

  return {
    createStaff: (args: CreateStaffRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}
