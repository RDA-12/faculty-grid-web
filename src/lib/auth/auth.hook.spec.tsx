import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, waitFor } from '@testing-library/react'
import { renderHook } from '../../../test/rtl-helper'
import { internalError } from '../../../test/mock/http-response/common.response'
import { queryClient } from '../common/query-client'
import type { ActionState } from '../common/types'
import { useLogout } from './auth.hook'
import { logoutAction } from './logout.action'

vi.mock('./logout.action', () => ({
  logoutAction: vi.fn().mockResolvedValue({ data: true }),
}))

describe('AuthHook', () => {
  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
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
