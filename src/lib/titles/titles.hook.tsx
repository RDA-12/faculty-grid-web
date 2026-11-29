'use client'

import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import type { CreateTitleRequest } from './titles.schema'
import { createTitleAction } from './titles.action'
import type { ActionState } from '../common/types'
import type { Title } from './titles.types'

const TITLES_KEY = ['titles'] as const

export function useCreateTitle(
  onSettled?: (
    vars: CreateTitleRequest,
    res: ActionState<CreateTitleRequest, Title>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-title']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateTitleRequest) => createTitleAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: TITLES_KEY })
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
    select: (m) => m.state.variables as CreateTitleRequest,
  })

  return {
    createTitle: (args: CreateTitleRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}
