import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCreateRoom } from './rooms.hook'
import { RoomType, type Room } from './room.types'
import { act, waitFor } from '@testing-library/react'
import { internalError } from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'
import { createRoomAction } from './rooms.action'
import type { CreateRoomRequest } from './rooms.schema'
import type { ActionState } from '../common/types'
import { queryClient } from '../common/query-client'

vi.mock('./rooms.action', () => ({
  createRoomAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      buildingId: 'building-1',
      name: 'Ruang 101',
      type: 'classroom',
    },
  }),
}))

describe('RoomsHook', () => {
  const createRequest: CreateRoomRequest = {
    buildingId: 'building-1',
    name: 'Ruang 101',
    type: RoomType.classroom,
  }

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  describe('useCreateRoom', () => {
    it('should calls createRoomAction once', async () => {
      const { result } = renderHook(() => useCreateRoom())

      result.current.createRoom(createRequest)

      await waitFor(() =>
        expect(createRoomAction).toHaveBeenCalledExactlyOnceWith(createRequest),
      )
    })

    it('should calls onSettled when success', async () => {
      const expectedData: ActionState<CreateRoomRequest, Room> = {
        data: {
          id: 'id',
          ...createRequest,
        },
      }
      vi.mocked(createRoomAction).mockResolvedValueOnce(expectedData)
      let receivedArgs: CreateRoomRequest
      let receivedData: ActionState<CreateRoomRequest, Room>
      const { result } = renderHook(() =>
        useCreateRoom((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createRoom(createRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(createRequest))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should calls onSettled when failed', async () => {
      const expectedData: ActionState<CreateRoomRequest, Room> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createRoomAction).mockResolvedValueOnce(expectedData)
      let receivedArgs: CreateRoomRequest
      let receivedData: ActionState<CreateRoomRequest, Room>
      const { result } = renderHook(() =>
        useCreateRoom((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createRoom(createRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(createRequest))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should update pendingCreation list when called', async () => {
      let resolve!: (v: ActionState<CreateRoomRequest, Room>) => void
      vi.mocked(createRoomAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useCreateRoom())

      expect(result.current.pendingCreation.length).toBe(0)

      result.current.createRoom(createRequest)

      await waitFor(() => expect(result.current.pendingCreation.length).toBe(1))

      await act(async () => {
        resolve({ data: { id: 'id', ...createRequest } })
      })

      await waitFor(() => expect(result.current.pendingCreation.length).toBe(0))
    })

    it('should invalidate rooms query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useCreateRoom())

      result.current.createRoom(createRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({ queryKey: ['rooms'] }),
      )
    })
  })
})
