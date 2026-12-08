import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useCohorts,
  useCreateCohort,
  useDeleteCohort,
  useUpdateCohort,
  type UpdateCohortVariables,
} from './cohorts.hook'
import { CohortStatus, type Cohort } from './cohort.types'
import {
  createCohortAction,
  deleteCohortAction,
  updateCohortAction,
} from './cohorts.action'
import { getCohortsQuery, type GetCohortsQueryResult } from './cohorts.query'
import type { CreateCohortRequest, UpdateCohortRequest } from './cohorts.schema'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import { queryClient } from '../common/query-client'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'

vi.mock('./cohorts.query', () => ({
  getCohortsQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'id',
          name: 'Angkatan 2026',
          entryYear: 2026,
          status: 'active',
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

vi.mock('./cohorts.action', () => ({
  createCohortAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Angkatan 2026',
      entryYear: 2026,
      status: 'active',
    },
  }),
  deleteCohortAction: vi.fn().mockResolvedValue({
    data: true,
  }),
  updateCohortAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Angkatan 2026 Revisi',
      entryYear: 2026,
      status: 'graduated',
    },
  }),
}))

describe('CohortsHook', () => {
  const createRequest: CreateCohortRequest = {
    name: 'Angkatan 2026',
    entryYear: 2026,
    status: CohortStatus.active,
  }

  const cohorts: PaginatedData<Cohort> = {
    data: [
      {
        id: 'id',
        name: 'Angkatan 2026',
        entryYear: 2026,
        status: CohortStatus.active,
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

  describe('useCohorts', () => {
    it('should have cohorts set when initialState have it and not run getCohortsQuery', () => {
      const { result } = renderHook(() => useCohorts({ data: cohorts }))

      expect(result.current.cohorts).toStrictEqual(cohorts)
      expect(getCohortsQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState have it and not run getCohortsQuery', async () => {
      const { result } = renderHook(() =>
        useCohorts({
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
      expect(getCohortsQuery).not.toHaveBeenCalled()
    })

    it('should run getCohortsQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useCohorts())

      expect(getCohortsQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.cohorts).toBeTruthy())
    })

    it('should run getCohortsQuery when initialState is empty with correct params', async () => {
      const params = {
        search: '2026',
        status: CohortStatus.active,
        entryYear: 2026,
        page: 1,
        pageSize: 10,
      }
      const { result } = renderHook(() => useCohorts(undefined, params))

      expect(getCohortsQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        params,
      )
      await waitFor(() => expect(result.current.cohorts).toBeTruthy())
    })

    it('should call onResult with settled result and refresh helper', async () => {
      const onResult = vi.fn()
      const { result } = renderHook(() =>
        useCohorts(undefined, undefined, { onResult }),
      )

      await waitFor(() => expect(result.current.cohorts).toBeTruthy())
      expect(onResult).toHaveBeenCalledExactlyOnceWith(
        { data: cohorts },
        { refresh: expect.any(Function) },
      )
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve!: (v: GetCohortsQueryResult) => void
        vi.mocked(getCohortsQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useCohorts({
            error: { status: 500, ...internalError.error },
          }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: cohorts })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getCohortsQuery on refresh', async () => {
        const { result } = renderHook(() => useCohorts())
        await waitFor(() => expect(result.current.cohorts).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(getCohortsQuery).toHaveBeenCalledTimes(2))
      })

      it('should set error when getCohortsQuery failed', async () => {
        vi.mocked(getCohortsQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useCohorts())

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

  describe('useDeleteCohort', () => {
    const cohortToDelete: Cohort = cohorts.data[0]!

    it('should call deleteCohortAction once with cohort id', async () => {
      const { result } = renderHook(() => useDeleteCohort())

      result.current.deleteCohort(cohortToDelete)

      await waitFor(() =>
        expect(deleteCohortAction).toHaveBeenCalledExactlyOnceWith(
          cohortToDelete.id,
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<string, boolean> = { data: true }
      vi.mocked(deleteCohortAction).mockResolvedValueOnce(expectedData)
      let receivedCohort: Cohort
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteCohort((cohort, data) => {
          receivedCohort = cohort
          receivedData = data
        }),
      )

      result.current.deleteCohort(cohortToDelete)

      await waitFor(() => expect(receivedCohort).toStrictEqual(cohortToDelete))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<string, boolean> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(deleteCohortAction).mockResolvedValueOnce(expectedData)
      let receivedCohort: Cohort
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteCohort((cohort, data) => {
          receivedCohort = cohort
          receivedData = data
        }),
      )

      result.current.deleteCohort(cohortToDelete)

      await waitFor(() => expect(receivedCohort).toStrictEqual(cohortToDelete))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should update pendingDeletion list when called', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCohortAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useDeleteCohort())

      expect(result.current.pendingDeletion.length).toBe(0)

      result.current.deleteCohort(cohortToDelete)

      await waitFor(() => expect(result.current.pendingDeletion.length).toBe(1))

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() => expect(result.current.pendingDeletion.length).toBe(0))
    })

    it('should invalidate cohorts query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useDeleteCohort())

      result.current.deleteCohort(cohortToDelete)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({
          queryKey: ['cohorts'],
        }),
      )
    })

    it('should not invalidate cohorts query when failed', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(deleteCohortAction).mockResolvedValueOnce({
        error: {
          status: 500,
          ...internalError.error,
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useDeleteCohort(() => {
          settled = true
        }),
      )

      result.current.deleteCohort(cohortToDelete)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })

  describe('useUpdateCohort', () => {
    const updateRequest: UpdateCohortRequest = {
      name: 'Angkatan 2026 Revisi',
      entryYear: 2026,
      status: CohortStatus.graduated,
    }

    it('should call updateCohortAction once', async () => {
      const { result } = renderHook(() => useUpdateCohort())

      result.current.updateCohort('id', updateRequest)

      await waitFor(() =>
        expect(updateCohortAction).toHaveBeenCalledExactlyOnceWith(
          'id',
          updateRequest,
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<UpdateCohortRequest, Cohort> = {
        data: {
          id: 'id',
          ...updateRequest,
        },
      }
      vi.mocked(updateCohortAction).mockResolvedValueOnce(expectedData)
      let receivedVars: UpdateCohortVariables
      let receivedData: ActionState<UpdateCohortRequest, Cohort>
      const { result } = renderHook(() =>
        useUpdateCohort((vars, data) => {
          receivedVars = vars
          receivedData = data
        }),
      )

      result.current.updateCohort('id', updateRequest)

      await waitFor(() =>
        expect(receivedVars).toStrictEqual({ id: 'id', data: updateRequest }),
      )
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<UpdateCohortRequest, Cohort> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(updateCohortAction).mockResolvedValueOnce(expectedData)
      let receivedVars: UpdateCohortVariables
      let receivedData: ActionState<UpdateCohortRequest, Cohort>
      const { result } = renderHook(() =>
        useUpdateCohort((vars, data) => {
          receivedVars = vars
          receivedData = data
        }),
      )

      result.current.updateCohort('id', updateRequest)

      await waitFor(() =>
        expect(receivedVars).toStrictEqual({ id: 'id', data: updateRequest }),
      )
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should update pendingUpdate list when called', async () => {
      let resolve!: (v: ActionState<UpdateCohortRequest, Cohort>) => void
      vi.mocked(updateCohortAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useUpdateCohort())

      expect(result.current.pendingUpdate.length).toBe(0)

      result.current.updateCohort('id', updateRequest)

      await waitFor(() => expect(result.current.pendingUpdate.length).toBe(1))

      await act(async () => {
        resolve({ data: { id: 'id', ...updateRequest } })
      })

      await waitFor(() => expect(result.current.pendingUpdate.length).toBe(0))
    })

    it('should invalidate cohorts query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useUpdateCohort())

      result.current.updateCohort('id', updateRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({
          queryKey: ['cohorts'],
        }),
      )
    })

    it('should not invalidate cohorts query when failed', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(updateCohortAction).mockResolvedValueOnce({
        error: {
          status: 500,
          ...internalError.error,
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useUpdateCohort(() => {
          settled = true
        }),
      )

      result.current.updateCohort('id', updateRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })

    it('should not invalidate cohorts query when validation errors returned', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(updateCohortAction).mockResolvedValueOnce({
        errors: {
          name: 'Wajib diisi',
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useUpdateCohort(() => {
          settled = true
        }),
      )

      result.current.updateCohort('id', updateRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })
})
