'use client'

import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import type { ActionState } from '../common/types'
import type { Cohort } from './cohort.types'
import { createCohortAction } from './cohorts.action'
import type { CreateCohortRequest } from './cohorts.schema'

const COHORTS_KEY = ['cohorts'] as const

export function useCreateCohort(
  onSettled?: (
    vars: CreateCohortRequest,
    res: ActionState<CreateCohortRequest, Cohort>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-cohort']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateCohortRequest) => createCohortAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error && !data.errors) {
        await queryClient.invalidateQueries({ queryKey: COHORTS_KEY })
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
    select: (m) => m.state.variables as CreateCohortRequest,
  })

  return {
    createCohort: (args: CreateCohortRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}
