import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCreateCohort } from './cohorts.hook'
import { CohortStatus, type Cohort } from './cohort.types'
import { createCohortAction } from './cohorts.action'
import type { CreateCohortRequest } from './cohorts.schema'
import type { ActionState } from '../common/types'
import { queryClient } from '../common/query-client'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'

vi.mock('./cohorts.action', () => ({
  createCohortAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Angkatan 2026',
      entryYear: 2026,
      status: 'active',
    },
  }),
}))

describe('CohortsHook', () => {
  const createRequest: CreateCohortRequest = {
    name: 'Angkatan 2026',
    entryYear: 2026,
    status: CohortStatus.active,
  }

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  describe('useCreateCohort', () => {
    it('should call createCohortAction once', async () => {
      const { result } = renderHook(() => useCreateCohort())

      result.current.createCohort(createRequest)

      await waitFor(() =>
        expect(createCohortAction).toHaveBeenCalledExactlyOnceWith(
          createRequest,
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<CreateCohortRequest, Cohort> = {
        data: {
          id: 'id',
          ...createRequest,
        },
      }
      vi.mocked(createCohortAction).mockResolvedValueOnce(expectedData)
      let receivedArgs: CreateCohortRequest
      let receivedData: ActionState<CreateCohortRequest, Cohort>
      const { result } = renderHook(() =>
        useCreateCohort((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createCohort(createRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(createRequest))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<CreateCohortRequest, Cohort> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createCohortAction).mockResolvedValueOnce(expectedData)
      let receivedArgs: CreateCohortRequest
      let receivedData: ActionState<CreateCohortRequest, Cohort>
      const { result } = renderHook(() =>
        useCreateCohort((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createCohort(createRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(createRequest))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should update pendingCreation list when called', async () => {
      let resolve!: (v: ActionState<CreateCohortRequest, Cohort>) => void
      vi.mocked(createCohortAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useCreateCohort())

      expect(result.current.pendingCreation.length).toBe(0)

      result.current.createCohort(createRequest)

      await waitFor(() => expect(result.current.pendingCreation.length).toBe(1))

      await act(async () => {
        resolve({ data: { id: 'id', ...createRequest } })
      })

      await waitFor(() => expect(result.current.pendingCreation.length).toBe(0))
    })

    it('should invalidate cohorts query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useCreateCohort())

      result.current.createCohort(createRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({
          queryKey: ['cohorts'],
        }),
      )
    })

    it('should not invalidate cohorts query when failed', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(createCohortAction).mockResolvedValueOnce({
        error: {
          status: 500,
          ...internalError.error,
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useCreateCohort(() => {
          settled = true
        }),
      )

      result.current.createCohort(createRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })

    it('should not invalidate cohorts query when validation errors returned', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(createCohortAction).mockResolvedValueOnce({
        errors: {
          name: 'Wajib diisi',
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useCreateCohort(() => {
          settled = true
        }),
      )

      result.current.createCohort(createRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })
})
