import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCreateBuilding } from './buildings.hook'
import type { Building } from './building.types'
import { act, waitFor } from '@testing-library/react'
import { internalError } from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'
import { createBuildingAction } from './buildings.action'
import type { CreateBuildingRequest } from './buildings.schema'
import type { ActionState } from '../common/types'
import { queryClient } from '../common/query-client'

vi.mock('./buildings.action', () => ({
  createBuildingAction: vi.fn().mockResolvedValue({
    data: { id: 'id', name: 'name' },
  }),
}))

describe('BuildingsHook', () => {
  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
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
})
