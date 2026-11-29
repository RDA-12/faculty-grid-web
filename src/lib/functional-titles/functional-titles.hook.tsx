'use client'

import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import type { CreateFunctionalTitleRequest } from './functional-titles.schema'
import { createFunctionalTitleAction } from './functional-titles.action'
import type { ActionState } from '../common/types'
import type { FunctionalTitle } from './functional-titles.types'

const FUNCTIONAL_TITLES_KEY = ['functional-titles'] as const

export function useCreateFunctionalTitle(
  onSettled?: (
    vars: CreateFunctionalTitleRequest,
    res: ActionState<CreateFunctionalTitleRequest, FunctionalTitle>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-functional-title']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateFunctionalTitleRequest) =>
      createFunctionalTitleAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: FUNCTIONAL_TITLES_KEY })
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
    select: (m) => m.state.variables as CreateFunctionalTitleRequest,
  })

  return {
    createFunctionalTitle: (args: CreateFunctionalTitleRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}
