'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { loginAction } from './auth.action'
import type { LoginRequest } from './auth.schema'
import { logoutAction } from './logout.action'
import type { ActionState } from '../common/types'

export function useLogin(
  onSettled?: (
    vars: LoginRequest,
    res: ActionState<LoginRequest, boolean>,
  ) => void,
) {
  const mutationKey = ['login']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: LoginRequest) => loginAction(args),
    onSettled: (data, error, variables) => {
      if (!onSettled) return
      if (data) onSettled(variables, data)
      if (error) {
        onSettled(variables, {
          error: { status: 500, title: 'Internal error', detail: `${error}` },
        })
      }
    },
  })

  return {
    login: (args: LoginRequest) => {
      mutation.mutate(args)
    },
    isPending: mutation.isPending,
  }
}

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
