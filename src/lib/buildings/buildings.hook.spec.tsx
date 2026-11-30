import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useBuilding,
  useBuildings,
  useCreateBuilding,
  useDeleteBuilding,
  useUpdateBuilding,
  type UpdateBuildingVariables,
} from './buildings.hook'
import type { Building } from './building.types'
import { act, waitFor } from '@testing-library/react'
import { internalError } from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'
import {
  createBuildingAction,
  deleteBuildingAction,
  updateBuildingAction,
} from './buildings.action'
import {
  getBuildingByIdQuery,
  getBuildingsQuery,
  type GetBuildingByIdQueryResult,
  type GetBuildingsQueryResult,
} from './buildings.query'
import type {
  CreateBuildingRequest,
  UpdateBuildingRequest,
} from './buildings.schema'
import type { ActionState } from '../common/types'
import type { PaginatedData } from '../common/pagination'
import { queryClient } from '../common/query-client'

vi.mock('./buildings.query', () => ({
  getBuildingsQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'id',
          name: 'Gedung A',
        },
      ],
      pagination: {
        total: 1,
        page: 1,
        pageSize: 10,
      },
    },
  }),
  getBuildingByIdQuery: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Gedung A',
    },
  }),
}))

vi.mock('./buildings.action', () => ({
  createBuildingAction: vi.fn().mockResolvedValue({
    data: { id: 'id', name: 'name' },
  }),
  updateBuildingAction: vi.fn().mockResolvedValue({
    data: { id: 'id', name: 'Gedung B' },
  }),
  deleteBuildingAction: vi.fn().mockResolvedValue({
    data: true,
  }),
}))

describe('BuildingsHook', () => {
  const buildings: PaginatedData<Building> = {
    data: [
      {
        id: 'id',
        name: 'Gedung A',
      },
    ],
    pagination: {
      total: 1,
      page: 1,
      pageSize: 10,
    },
  }

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  describe('useBuildings', () => {
    it('should have buildings set when initialState have it and not run getBuildingsQuery', () => {
      const { result } = renderHook(() => useBuildings({ data: buildings }))

      expect(result.current.buildings).toStrictEqual(buildings)
      expect(getBuildingsQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState have it and not run getBuildingsQuery', async () => {
      const { result } = renderHook(() =>
        useBuildings({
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
      expect(getBuildingsQuery).not.toHaveBeenCalled()
    })

    it('should run getBuildingsQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useBuildings())

      expect(getBuildingsQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.buildings).toBeTruthy())
    })

    it('should run getBuildingsQuery when initialState is empty with correct params', async () => {
      const { result } = renderHook(() =>
        useBuildings(undefined, { search: 'gedung' }),
      )

      expect(getBuildingsQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        {
          search: 'gedung',
        },
      )
      await waitFor(() => expect(result.current.buildings).toBeTruthy())
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve: (v: GetBuildingsQueryResult) => void
        vi.mocked(getBuildingsQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useBuildings({
            error: { status: 500, ...internalError.error },
          }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: buildings })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getBuildingsQuery once', async () => {
        const { result } = renderHook(() => useBuildings())
        await waitFor(() => expect(result.current.buildings).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(getBuildingsQuery).toHaveBeenCalledTimes(2))
      })

      it('should set error when getBuildingsQuery failed', async () => {
        vi.mocked(getBuildingsQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useBuildings())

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

  describe('useBuilding', () => {
    it('should not run getBuildingByIdQuery when id is not provided', () => {
      const { result } = renderHook(() => useBuilding())

      expect(getBuildingByIdQuery).not.toHaveBeenCalled()
      expect(result.current.building).toBeNull()
    })

    it('should run getBuildingByIdQuery with id when id is provided', async () => {
      const { result } = renderHook(() => useBuilding('id'))

      expect(getBuildingByIdQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        'id',
      )
      await waitFor(() =>
        expect(result.current.building).toStrictEqual({
          id: 'id',
          name: 'Gedung A',
        }),
      )
    })

    it('should set error when getBuildingByIdQuery fails and clear on refresh', async () => {
      let resolve!: (v: GetBuildingByIdQueryResult) => void
      vi.mocked(getBuildingByIdQuery).mockResolvedValueOnce({
        error: { status: 500, ...internalError.error },
      })
      const { result } = renderHook(() => useBuilding('id'))

      await waitFor(() =>
        expect(result.current.error).toStrictEqual({
          status: 500,
          ...internalError.error,
        }),
      )

      vi.mocked(getBuildingByIdQuery).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      result.current.refresh()

      await waitFor(() => expect(result.current.isLoading).toBeTruthy())
      await waitFor(() => expect(result.current.error).toBeNull())

      await act(async () => {
        resolve({ data: { id: 'id', name: 'Gedung A' } })
      })

      await waitFor(() => expect(result.current.isLoading).toBeFalsy())
      expect(result.current.building).toStrictEqual({
        id: 'id',
        name: 'Gedung A',
      })
    })
  })

  describe('useCreateBuilding', () => {
    it('should calls createBuildingAction once', async () => {
      const { result } = renderHook(() => useCreateBuilding())

      result.current.createBuilding({ name: 'new building' })

      await waitFor(() =>
        expect(createBuildingAction).toHaveBeenCalledExactlyOnceWith({
          name: 'new building',
        }),
      )
    })

    it('should calls onSettled when success', async () => {
      const expectedData: ActionState<CreateBuildingRequest, Building> = {
        data: {
          id: 'id',
          name: 'new building',
        },
      }
      vi.mocked(createBuildingAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: CreateBuildingRequest = {
        name: 'new building',
      }
      let receivedArgs: CreateBuildingRequest
      let receivedData: ActionState<CreateBuildingRequest, Building>
      const { result } = renderHook(() =>
        useCreateBuilding((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createBuilding(expectedArgs)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should calls onSettled when failed', async () => {
      const expectedData: ActionState<CreateBuildingRequest, Building> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createBuildingAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: CreateBuildingRequest = {
        name: 'new building',
      }
      let receivedArgs: CreateBuildingRequest
      let receivedData: ActionState<CreateBuildingRequest, Building>
      const { result } = renderHook(() =>
        useCreateBuilding((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createBuilding(expectedArgs)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should update pendingCreation list when called', async () => {
      let resolve!: (v: ActionState<CreateBuildingRequest, Building>) => void
      vi.mocked(createBuildingAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useCreateBuilding())

      expect(result.current.pendingCreation.length).toBe(0)

      result.current.createBuilding({ name: 'new name' })

      await waitFor(() => expect(result.current.pendingCreation.length).toBe(1))

      await act(async () => {
        resolve({ data: { id: 'id', name: 'new name' } })
      })

      await waitFor(() => expect(result.current.pendingCreation.length).toBe(0))
    })

    it('should invalidate buildings query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useCreateBuilding())

      result.current.createBuilding({ name: 'new name' })

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({ queryKey: ['buildings'] }),
      )
    })
  })

  describe('useDeleteBuilding', () => {
    it('should call deleteBuildingAction once', async () => {
      const { result } = renderHook(() => useDeleteBuilding())

      result.current.deleteBuilding({
        id: 'id',
        name: 'Gedung A',
      })

      await waitFor(() =>
        expect(deleteBuildingAction).toHaveBeenCalledExactlyOnceWith('id'),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<string, boolean> = {
        data: true,
      }
      vi.mocked(deleteBuildingAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: Building = {
        id: 'id',
        name: 'Gedung A',
      }
      let receivedArgs: Building
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteBuilding((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteBuilding(expectedArgs)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<string, boolean> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(deleteBuildingAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: Building = {
        id: 'id',
        name: 'Gedung A',
      }
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteBuilding((_args, data) => {
          receivedData = data
        }),
      )

      result.current.deleteBuilding(expectedArgs)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingDeletion while mutation is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteBuildingAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const building: Building = {
        id: 'id',
        name: 'Gedung A',
      }
      const { result } = renderHook(() => useDeleteBuilding())

      expect(result.current.pendingDeletion).toStrictEqual([])

      act(() => {
        result.current.deleteBuilding(building)
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([building]),
      )

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([]),
      )
    })

    it('should invalidate buildings query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useDeleteBuilding())

      result.current.deleteBuilding({ id: 'id', name: 'Gedung A' })

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({ queryKey: ['buildings'] }),
      )
    })
  })

  describe('useUpdateBuilding', () => {
    const updateRequest: UpdateBuildingRequest = {
      name: 'Gedung B',
    }

    it('should call updateBuildingAction once', async () => {
      const { result } = renderHook(() => useUpdateBuilding())

      result.current.updateBuilding('id', updateRequest)

      await waitFor(() =>
        expect(updateBuildingAction).toHaveBeenCalledExactlyOnceWith(
          'id',
          updateRequest,
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<UpdateBuildingRequest, Building> = {
        data: {
          id: 'id',
          ...updateRequest,
        },
      }
      vi.mocked(updateBuildingAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: UpdateBuildingVariables = {
        id: 'id',
        data: updateRequest,
      }
      let receivedArgs: UpdateBuildingVariables
      let receivedData: ActionState<UpdateBuildingRequest, Building>
      const { result } = renderHook(() =>
        useUpdateBuilding((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateBuilding(expectedArgs.id, expectedArgs.data)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<UpdateBuildingRequest, Building> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(updateBuildingAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: UpdateBuildingVariables = {
        id: 'id',
        data: updateRequest,
      }
      let receivedArgs: UpdateBuildingVariables
      let receivedData: ActionState<UpdateBuildingRequest, Building>
      const { result } = renderHook(() =>
        useUpdateBuilding((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateBuilding(expectedArgs.id, expectedArgs.data)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingUpdate while mutation is pending', async () => {
      let resolve!: (v: ActionState<UpdateBuildingRequest, Building>) => void
      vi.mocked(updateBuildingAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useUpdateBuilding())

      expect(result.current.pendingUpdate).toStrictEqual([])

      act(() => {
        result.current.updateBuilding('id', updateRequest)
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([
          { id: 'id', data: updateRequest },
        ]),
      )

      await act(async () => {
        resolve({ data: buildings.data[0]! })
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([]),
      )
    })

    it('should invalidate buildings query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useUpdateBuilding())

      result.current.updateBuilding('id', updateRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({ queryKey: ['buildings'] }),
      )
    })
  })
})
