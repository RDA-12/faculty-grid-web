'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { logoutAction } from './logout.action'
import type { ActionState } from '../common/types'

export function useLogout(
  onSettled?: (res: ActionState<null, boolean>) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['logout']

  const mutation = useMutation({
    mutationKey,
    mutationFn: () => logoutAction(),
    onSettled: (data, error) => {
      if (data && !data.error) {
        queryClient.clear()
      }
      if (!onSettled) return
      if (data) onSettled(data)
      if (error) {
        onSettled({
          error: { status: 500, title: 'Internal error', detail: `${error}` },
        })
      }
    },
  })

  return {
    logout: () => {
      mutation.mutate()
    },
    isPending: mutation.isPending,
  }
}
