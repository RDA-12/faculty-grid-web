import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCreateTitle } from './titles.hook'
import { TitleScope, type Title } from './titles.types'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'
import { createTitleAction } from './titles.action'
import type { CreateTitleRequest } from './titles.schema'
import type { ActionState } from '../common/types'

vi.mock('./titles.action', () => ({
  createTitleAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Dekan',
      scope: 'faculty',
    },
  }),
}))

describe('TitleHook', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('useCreateTitle', () => {
    it('should call createTitleAction once', async () => {
      const { result } = renderHook(() => useCreateTitle())

      result.current.createTitle({
        name: 'new title',
        scope: TitleScope.faculty,
      })

      await waitFor(() =>
        expect(createTitleAction).toHaveBeenCalledExactlyOnceWith({
          name: 'new title',
          scope: TitleScope.faculty,
        }),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<CreateTitleRequest, Title> = {
        data: {
          id: 'id',
          name: 'new title',
          scope: TitleScope.faculty,
        },
      }
      vi.mocked(createTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: CreateTitleRequest = {
        name: 'new title',
        scope: TitleScope.faculty,
      }
      let receivedArgs: CreateTitleRequest
      let receivedData: ActionState<CreateTitleRequest, Title>
      const { result } = renderHook(() =>
        useCreateTitle((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createTitle(expectedArgs)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<CreateTitleRequest, Title> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: CreateTitleRequest = {
        name: 'new title',
        scope: TitleScope.faculty,
      }
      let receivedData: ActionState<CreateTitleRequest, Title>
      const { result } = renderHook(() =>
        useCreateTitle((_args, data) => {
          receivedData = data
        }),
      )

      result.current.createTitle(expectedArgs)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingCreation while mutation is pending', async () => {
      let resolve!: (v: ActionState<CreateTitleRequest, Title>) => void
      vi.mocked(createTitleAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const request: CreateTitleRequest = {
        name: 'Dekan',
        scope: TitleScope.faculty,
      }
      const { result } = renderHook(() => useCreateTitle())

      expect(result.current.pendingCreation).toStrictEqual([])

      act(() => {
        result.current.createTitle(request)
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
