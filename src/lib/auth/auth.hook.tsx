'use client'

import { useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { loginAction, logoutAction, switchScopeAction } from './auth.action'
import type { LoginRequest } from './auth.schema'
import type { DashboardScope } from '../common/dashboard-scope'
import type { ActionState } from '../common/types'

export function useLogin(
  onSettled?: (
    vars: LoginRequest,
    res: ActionState<LoginRequest, boolean>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['login']

  useEffect(() => {
    queryClient.clear()
  }, [queryClient])

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: LoginRequest) => loginAction(args),
    onSettled: (data, error, variables) => {
      if (data && !data.error) {
        queryClient.clear()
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
  const mutationKey = ['logout']

  const mutation = useMutation({
    mutationKey,
    mutationFn: () => logoutAction(),
    onSettled: (data, error) => {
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

export function useSwitchScope(
  onSettled?: (
    vars: DashboardScope,
    res: ActionState<DashboardScope, DashboardScope>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['switch-scope']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (scope: DashboardScope) => switchScopeAction(scope),
    onSettled: (data, error, variables) => {
      if (data && !data.error) {
        queryClient.clear()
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

  return {
    switchScope: (scope: DashboardScope) => {
      mutation.mutate(scope)
    },
    isPending: mutation.isPending,
  }
}
