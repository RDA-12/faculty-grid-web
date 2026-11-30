import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useCreateRoom,
  useDeleteRoom,
  useRooms,
  useUpdateRoom,
  type UpdateRoomVariables,
} from './rooms.hook'
import { RoomType, type Room } from './room.types'
import { act, waitFor } from '@testing-library/react'
import { internalError } from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'
import {
  createRoomAction,
  deleteRoomAction,
  updateRoomAction,
} from './rooms.action'
import { getRoomsQuery, type GetRoomsQueryResult } from './rooms.query'
import type { CreateRoomRequest, UpdateRoomRequest } from './rooms.schema'
import type { ActionState } from '../common/types'
import type { PaginatedData } from '../common/pagination'
import { queryClient } from '../common/query-client'

vi.mock('./rooms.query', () => ({
  getRoomsQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'id',
          buildingId: 'building-1',
          name: 'Ruang 101',
          type: 'classroom',
        },
      ],
      pagination: {
        total: 1,
        page: 1,
        pageSize: 10,
      },
    },
  }),
}))

vi.mock('./rooms.action', () => ({
  createRoomAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      buildingId: 'building-1',
      name: 'Ruang 101',
      type: 'classroom',
    },
  }),
  deleteRoomAction: vi.fn().mockResolvedValue({
    data: true,
  }),
  updateRoomAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      buildingId: 'building-1',
      name: 'Lab Komputer',
      type: 'lab',
    },
  }),
}))

describe('RoomsHook', () => {
  const rooms: PaginatedData<Room> = {
    data: [
      {
        id: 'id',
        buildingId: 'building-1',
        name: 'Ruang 101',
        type: RoomType.classroom,
      },
    ],
    pagination: {
      total: 1,
      page: 1,
      pageSize: 10,
    },
  }
  const createRequest: CreateRoomRequest = {
    buildingId: 'building-1',
    name: 'Ruang 101',
    type: RoomType.classroom,
  }

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  describe('useRooms', () => {
    it('should have rooms set when initialState have it and not run getRoomsQuery', () => {
      const { result } = renderHook(() => useRooms({ data: rooms }))

      expect(result.current.rooms).toStrictEqual(rooms)
      expect(getRoomsQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState have it and not run getRoomsQuery', async () => {
      const { result } = renderHook(() =>
        useRooms({
          error: {
            status: 500,
            ...internalError.error,
          },
        }),
      )

      expect(result.current.error).toStrictEqual({
        status: 500,
        ...internalError.error,
      })
      expect(getRoomsQuery).not.toHaveBeenCalled()
    })

    it('should run getRoomsQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useRooms())

      expect(getRoomsQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.rooms).toBeTruthy())
    })

    it('should run getRoomsQuery when initialState is empty with correct params', async () => {
      const { result } = renderHook(() =>
        useRooms(undefined, { search: 'ruang' }),
      )

      expect(getRoomsQuery).toHaveBeenCalledExactlyOnceWith(expect.anything(), {
        search: 'ruang',
      })
      await waitFor(() => expect(result.current.rooms).toBeTruthy())
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve: (v: GetRoomsQueryResult) => void
        vi.mocked(getRoomsQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useRooms({
            error: { status: 500, ...internalError.error },
          }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: rooms })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getRoomsQuery once', async () => {
        const { result } = renderHook(() => useRooms())
        await waitFor(() => expect(result.current.rooms).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(getRoomsQuery).toHaveBeenCalledTimes(2))
      })

      it('should set error when getRoomsQuery failed', async () => {
        vi.mocked(getRoomsQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useRooms())

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() =>
          expect(result.current.error).toStrictEqual({
            ...internalError.error,
            status: 500,
          }),
        )
      })
    })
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

  describe('useDeleteRoom', () => {
    const room: Room = {
      id: 'id',
      buildingId: 'building-1',
      name: 'Ruang 101',
      type: RoomType.classroom,
    }

    it('should call deleteRoomAction once', async () => {
      const { result } = renderHook(() => useDeleteRoom())

      result.current.deleteRoom(room)

      await waitFor(() =>
        expect(deleteRoomAction).toHaveBeenCalledExactlyOnceWith('id'),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<string, boolean> = {
        data: true,
      }
      vi.mocked(deleteRoomAction).mockResolvedValueOnce(expectedData)
      let receivedArgs: Room
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteRoom((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteRoom(room)

      await waitFor(() => expect(receivedArgs).toStrictEqual(room))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<string, boolean> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(deleteRoomAction).mockResolvedValueOnce(expectedData)
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteRoom((_args, data) => {
          receivedData = data
        }),
      )

      result.current.deleteRoom(room)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingDeletion while mutation is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteRoomAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useDeleteRoom())

      expect(result.current.pendingDeletion).toStrictEqual([])

      act(() => {
        result.current.deleteRoom(room)
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([room]),
      )

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([]),
      )
    })

    it('should invalidate rooms query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useDeleteRoom())

      result.current.deleteRoom(room)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({ queryKey: ['rooms'] }),
      )
    })
  })

  describe('useUpdateRoom', () => {
    const updateRequest: UpdateRoomRequest = {
      buildingId: 'building-1',
      name: 'Lab Komputer',
      type: RoomType.lab,
    }

    it('should call updateRoomAction once', async () => {
      const { result } = renderHook(() => useUpdateRoom())

      result.current.updateRoom('id', updateRequest)

      await waitFor(() =>
        expect(updateRoomAction).toHaveBeenCalledExactlyOnceWith(
          'id',
          updateRequest,
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<UpdateRoomRequest, Room> = {
        data: {
          id: 'id',
          ...updateRequest,
        },
      }
      vi.mocked(updateRoomAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: UpdateRoomVariables = {
        id: 'id',
        data: updateRequest,
      }
      let receivedArgs: UpdateRoomVariables
      let receivedData: ActionState<UpdateRoomRequest, Room>
      const { result } = renderHook(() =>
        useUpdateRoom((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateRoom(expectedArgs.id, expectedArgs.data)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<UpdateRoomRequest, Room> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(updateRoomAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: UpdateRoomVariables = {
        id: 'id',
        data: updateRequest,
      }
      let receivedArgs: UpdateRoomVariables
      let receivedData: ActionState<UpdateRoomRequest, Room>
      const { result } = renderHook(() =>
        useUpdateRoom((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateRoom(expectedArgs.id, expectedArgs.data)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingUpdate while mutation is pending', async () => {
      let resolve!: (v: ActionState<UpdateRoomRequest, Room>) => void
      vi.mocked(updateRoomAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useUpdateRoom())

      expect(result.current.pendingUpdate).toStrictEqual([])

      act(() => {
        result.current.updateRoom('id', updateRequest)
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([
          { id: 'id', data: updateRequest },
        ]),
      )

      await act(async () => {
        resolve({ data: rooms.data[0]! })
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([]),
      )
    })

    it('should invalidate rooms query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useUpdateRoom())

      result.current.updateRoom('id', updateRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({ queryKey: ['rooms'] }),
      )
    })
  })
})
