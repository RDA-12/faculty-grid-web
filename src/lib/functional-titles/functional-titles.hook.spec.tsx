import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCreateFunctionalTitle } from './functional-titles.hook'
import type { FunctionalTitle } from './functional-titles.types'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'
import { createFunctionalTitleAction } from './functional-titles.action'
import type { CreateFunctionalTitleRequest } from './functional-titles.schema'
import type { ActionState } from '../common/types'

vi.mock('./functional-titles.action', () => ({
  createFunctionalTitleAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Lektor',
    },
  }),
}))

describe('FunctionalTitleHook', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('useCreateFunctionalTitle', () => {
    it('should call createFunctionalTitleAction once', async () => {
      const { result } = renderHook(() => useCreateFunctionalTitle())

      result.current.createFunctionalTitle({
        name: 'Lektor',
      })

      await waitFor(() =>
        expect(createFunctionalTitleAction).toHaveBeenCalledExactlyOnceWith({
          name: 'Lektor',
        }),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<
        CreateFunctionalTitleRequest,
        FunctionalTitle
      > = {
        data: {
          id: 'id',
          name: 'Lektor',
        },
      }
      vi.mocked(createFunctionalTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: CreateFunctionalTitleRequest = {
        name: 'Lektor',
      }
      let receivedArgs: CreateFunctionalTitleRequest
      let receivedData: ActionState<
        CreateFunctionalTitleRequest,
        FunctionalTitle
      >
      const { result } = renderHook(() =>
        useCreateFunctionalTitle((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createFunctionalTitle(expectedArgs)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<
        CreateFunctionalTitleRequest,
        FunctionalTitle
      > = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createFunctionalTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: CreateFunctionalTitleRequest = {
        name: 'Lektor',
      }
      let receivedData: ActionState<
        CreateFunctionalTitleRequest,
        FunctionalTitle
      >
      const { result } = renderHook(() =>
        useCreateFunctionalTitle((_args, data) => {
          receivedData = data
        }),
      )

      result.current.createFunctionalTitle(expectedArgs)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingCreation while mutation is pending', async () => {
      let resolve!: (
        v: ActionState<CreateFunctionalTitleRequest, FunctionalTitle>,
      ) => void
      vi.mocked(createFunctionalTitleAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const request: CreateFunctionalTitleRequest = {
        name: 'Lektor',
      }
      const { result } = renderHook(() => useCreateFunctionalTitle())

      expect(result.current.pendingCreation).toStrictEqual([])

      act(() => {
        result.current.createFunctionalTitle(request)
      })

      await waitFor(() =>
        expect(result.current.pendingCreation).toStrictEqual([request]),
      )

      await act(async () => {
        resolve({
          data: {
            id: 'id',
            ...request,
          },
        })
      })

      await waitFor(() =>
        expect(result.current.pendingCreation).toStrictEqual([]),
      )
    })
  })
})
