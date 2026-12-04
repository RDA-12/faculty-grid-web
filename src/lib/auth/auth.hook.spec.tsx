import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, waitFor } from '@testing-library/react'
import { renderHook } from '../../../test/rtl-helper'
import { internalError } from '../../../test/mock/http-response/common.response'
import { queryClient } from '../common/query-client'
import type { ActionState } from '../common/types'
import { loginAction } from './auth.action'
import type { LoginRequest } from './auth.schema'
import { useLogin, useLogout } from './auth.hook'
import { logoutAction } from './logout.action'

vi.mock('./auth.action', () => ({
  loginAction: vi.fn().mockResolvedValue({ data: true }),
}))

vi.mock('./logout.action', () => ({
  logoutAction: vi.fn().mockResolvedValue({ data: true }),
}))

describe('AuthHook', () => {
  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  describe('useLogin', () => {
    const loginRequest: LoginRequest = {
      email: 'email@email.com',
      password: 'password',
    }

    it('should call loginAction once with LoginRequest', async () => {
      const { result } = renderHook(() => useLogin())

      result.current.login(loginRequest)

      await waitFor(() =>
        expect(loginAction).toHaveBeenCalledExactlyOnceWith(loginRequest),
      )
    })

    it('should call onSettled when success', async () => {
      const expected: ActionState<LoginRequest, boolean> = { data: true }
      vi.mocked(loginAction).mockResolvedValueOnce(expected)
      const onSettled = vi.fn()
      const { result } = renderHook(() => useLogin(onSettled))

      result.current.login(loginRequest)

      await waitFor(() =>
        expect(onSettled).toHaveBeenCalledExactlyOnceWith(
          loginRequest,
          expected,
        ),
      )
    })

    it('should call onSettled when failed', async () => {
      const expected: ActionState<LoginRequest, boolean> = {
        error: { status: 500, ...internalError.error },
      }
      vi.mocked(loginAction).mockResolvedValueOnce(expected)
      const onSettled = vi.fn()
      const { result } = renderHook(() => useLogin(onSettled))

      result.current.login(loginRequest)

      await waitFor(() =>
        expect(onSettled).toHaveBeenCalledExactlyOnceWith(
          loginRequest,
          expected,
        ),
      )
    })

    it('should call onSettled with internal error when loginAction rejects', async () => {
      vi.mocked(loginAction).mockRejectedValueOnce(new Error('Network error'))
      const onSettled = vi.fn()
      const { result } = renderHook(() => useLogin(onSettled))

      result.current.login(loginRequest)

      await waitFor(() =>
        expect(onSettled).toHaveBeenCalledExactlyOnceWith(loginRequest, {
          error: {
            status: 500,
            title: 'Internal error',
            detail: 'Error: Network error',
          },
        }),
      )
    })

    it('should set isPending while loginAction is pending', async () => {
      let resolve!: (v: ActionState<LoginRequest, boolean>) => void
      vi.mocked(loginAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useLogin())

      expect(result.current.isPending).toBe(false)

      result.current.login(loginRequest)

      await waitFor(() => expect(result.current.isPending).toBe(true))

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() => expect(result.current.isPending).toBe(false))
    })
  })

  describe('useLogout', () => {
    it('should call logoutAction once', async () => {
      const { result } = renderHook(() => useLogout())

      result.current.logout()

      await waitFor(() => expect(logoutAction).toHaveBeenCalledOnce())
    })

    it('should call onSettled when success', async () => {
      const expected: ActionState<null, boolean> = { data: true }
      vi.mocked(logoutAction).mockResolvedValueOnce(expected)
      const onSettled = vi.fn()
      const { result } = renderHook(() => useLogout(onSettled))

      result.current.logout()

      await waitFor(() =>
        expect(onSettled).toHaveBeenCalledExactlyOnceWith(expected),
      )
    })

    it('should call onSettled when failed', async () => {
      const expected: ActionState<null, boolean> = {
        error: { status: 500, ...internalError.error },
      }
      vi.mocked(logoutAction).mockResolvedValueOnce(expected)
      const onSettled = vi.fn()
      const { result } = renderHook(() => useLogout(onSettled))

      result.current.logout()

      await waitFor(() =>
        expect(onSettled).toHaveBeenCalledExactlyOnceWith(expected),
      )
    })

    it('should set isPending while logoutAction is pending', async () => {
      let resolve!: (v: ActionState<null, boolean>) => void
      vi.mocked(logoutAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useLogout())

      expect(result.current.isPending).toBe(false)

      result.current.logout()

      await waitFor(() => expect(result.current.isPending).toBe(true))

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() => expect(result.current.isPending).toBe(false))
    })

    it('should clear queryClient cache on success', async () => {
      const clearSpy = vi.spyOn(queryClient, 'clear')
      const { result } = renderHook(() => useLogout())
      clearSpy.mockClear()

      result.current.logout()

      await waitFor(() => expect(clearSpy).toHaveBeenCalledOnce())
    })

    it('should not clear queryClient cache on error', async () => {
      vi.mocked(logoutAction).mockResolvedValueOnce({
        error: { status: 500, ...internalError.error },
      })
      const clearSpy = vi.spyOn(queryClient, 'clear')
      const { result } = renderHook(() => useLogout())
      clearSpy.mockClear()

      result.current.logout()

      await waitFor(() => expect(logoutAction).toHaveBeenCalledOnce())
      await waitFor(() => expect(result.current.isPending).toBe(false))
      expect(clearSpy).not.toHaveBeenCalled()
    })
  })
})
