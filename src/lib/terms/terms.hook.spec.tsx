import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useCreateTerm,
  useDeleteTerm,
  useTerm,
  useTerms,
  useUpdateTerm,
  type UpdateTermVariables,
} from './terms.hook'
import { TermStatus, type Term } from './term.types'
import { act, waitFor } from '@testing-library/react'
import {
  conflictError,
  internalError,
} from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'
import {
  createTermAction,
  deleteTermAction,
  updateTermAction,
} from './terms.action'
import type { ActionState } from '../common/types'
import {
  getTermByIdQuery,
  getTermsQuery,
  type GetTermsQueryResult,
} from './terms.query'
import type { PaginatedData } from '../common/pagination'
import type { CreateTermRequest, UpdateTermRequest } from './terms.schema'
import { queryClient } from '../common/query-client'

const createdTerm: Term = {
  id: 'term-1',
  academicYearId: 'ay-1',
  name: 'Semester Ganjil',
  startDate: '2026-08-01',
  endDate: '2026-12-31',
  status: TermStatus.planned,
}

vi.mock('./terms.query', () => ({
  getTermsQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'term-1',
          academicYearId: 'ay-1',
          name: 'Semester Ganjil',
          startDate: '2026-08-01',
          endDate: '2026-12-31',
          status: 'planned',
        },
      ],
      pagination: {
        total: 1,
        page: 1,
        pageSize: 10,
      },
    },
  }),
  getTermByIdQuery: vi.fn().mockResolvedValue({
    data: {
      id: 'term-1',
      academicYearId: 'ay-1',
      name: 'Semester Ganjil',
      startDate: '2026-08-01',
      endDate: '2026-12-31',
      status: 'planned',
    },
  }),
}))

vi.mock('./terms.action', () => ({
  createTermAction: vi.fn().mockResolvedValue({
    data: {
      id: 'term-1',
      academicYearId: 'ay-1',
      name: 'Semester Ganjil',
      startDate: '2026-08-01',
      endDate: '2026-12-31',
      status: 'planned',
    },
  }),
  deleteTermAction: vi.fn().mockResolvedValue({
    data: true,
  }),
  updateTermAction: vi.fn().mockResolvedValue({
    data: {
      id: 'term-1',
      academicYearId: 'ay-1',
      name: 'Semester Ganjil',
      startDate: '2026-08-01',
      endDate: '2026-12-31',
      status: 'active',
    },
  }),
}))

describe('TermsHook', () => {
  const terms: PaginatedData<Term> = {
    data: [createdTerm],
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

  describe('useTerms', () => {
    it('should have terms set when initialState has it and not run getTermsQuery', () => {
      const { result } = renderHook(() => useTerms({ data: terms }))

      expect(result.current.terms).toStrictEqual(terms)
      expect(getTermsQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState has it and not run getTermsQuery', () => {
      const { result } = renderHook(() =>
        useTerms({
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
      expect(getTermsQuery).not.toHaveBeenCalled()
    })

    it('should run getTermsQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useTerms())

      expect(getTermsQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.terms).toBeTruthy())
    })

    it('should run getTermsQuery when initialState is empty with correct params', async () => {
      const { result } = renderHook(() =>
        useTerms(undefined, {
          search: 'Ganjil',
          academicYearId: 'ay-1',
          status: TermStatus.active,
        }),
      )

      expect(getTermsQuery).toHaveBeenCalledExactlyOnceWith(expect.anything(), {
        search: 'Ganjil',
        academicYearId: 'ay-1',
        status: TermStatus.active,
      })
      await waitFor(() => expect(result.current.terms).toBeTruthy())
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve!: (v: GetTermsQueryResult) => void
        vi.mocked(getTermsQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useTerms({
            error: { status: 500, ...internalError.error },
          }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: terms })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getTermsQuery once on refresh', async () => {
        const { result } = renderHook(() => useTerms())
        await waitFor(() => expect(result.current.terms).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(getTermsQuery).toHaveBeenCalledTimes(2))
      })

      it('should set error when getTermsQuery failed on refresh', async () => {
        vi.mocked(getTermsQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useTerms())

        await waitFor(() => expect(result.current.error).toBeTruthy())
      })
    })

    describe('onResult', () => {
      it('should invoke onResult with data and refresh helper', async () => {
        const onResult = vi.fn()
        renderHook(() => useTerms(undefined, undefined, { onResult }))

        await waitFor(() =>
          expect(onResult).toHaveBeenCalledExactlyOnceWith(
            { data: terms },
            { refresh: expect.any(Function) },
          ),
        )
      })

      it('should invoke onResult with error and trigger refetch via helpers.refresh', async () => {
        vi.mocked(getTermsQuery).mockResolvedValueOnce({
          error: { status: 500, ...internalError.error },
        })
        const onResult = vi.fn()
        renderHook(() => useTerms(undefined, undefined, { onResult }))

        await waitFor(() =>
          expect(onResult).toHaveBeenCalledWith(
            { error: { status: 500, ...internalError.error } },
            { refresh: expect.any(Function) },
          ),
        )

        const helpers = onResult.mock.calls[0]?.[1]
        helpers.refresh()

        await waitFor(() => expect(getTermsQuery).toHaveBeenCalledTimes(2))
      })
    })
  })

  describe('useCreateTerm', () => {
    const createRequest: CreateTermRequest = {
      academicYearId: 'ay-1',
      name: 'Semester Ganjil',
      startDate: '2026-08-01',
      endDate: '2026-12-31',
      status: TermStatus.planned,
    }

    it('should call createTermAction once', async () => {
      const { result } = renderHook(() => useCreateTerm())

      result.current.createTerm(createRequest)

      await waitFor(() =>
        expect(createTermAction).toHaveBeenCalledExactlyOnceWith(createRequest),
      )
    })

    it('should call onSettled with variables and data when create is success', async () => {
      const expectedData: ActionState<CreateTermRequest, Term> = {
        data: createdTerm,
      }
      let receivedArgs: CreateTermRequest | undefined
      let receivedData: ActionState<CreateTermRequest, Term> | undefined

      const { result } = renderHook(() =>
        useCreateTerm((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createTerm(createRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(createRequest))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled with variables and error when create is failed', async () => {
      const expectedData: ActionState<CreateTermRequest, Term> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createTermAction).mockResolvedValueOnce(expectedData)

      let receivedArgs: CreateTermRequest | undefined
      let receivedData: ActionState<CreateTermRequest, Term> | undefined

      const { result } = renderHook(() =>
        useCreateTerm((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createTerm(createRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(createRequest))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingCreation while mutation is pending', async () => {
      let resolve!: (v: ActionState<CreateTermRequest, Term>) => void
      vi.mocked(createTermAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useCreateTerm())

      expect(result.current.pendingCreation).toStrictEqual([])

      await act(async () => {
        result.current.createTerm(createRequest)
      })

      await waitFor(() =>
        expect(result.current.pendingCreation).toStrictEqual([createRequest]),
      )

      await act(async () => {
        resolve({ data: createdTerm })
      })

      await waitFor(() =>
        expect(result.current.pendingCreation).toStrictEqual([]),
      )
    })

    it('should invalidate terms query when create is success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      const { result } = renderHook(() => useCreateTerm())

      result.current.createTerm(createRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({ queryKey: ['terms'] }),
      )
    })

    it('should not invalidate queries when create fails', async () => {
      vi.mocked(createTermAction).mockResolvedValueOnce({
        error: { status: 409, ...conflictError.error },
      })
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      let settled = false
      const { result } = renderHook(() =>
        useCreateTerm(() => {
          settled = true
        }),
      )

      result.current.createTerm(createRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })

  describe('useDeleteTerm', () => {
    it('should call deleteTermAction once', async () => {
      const { result } = renderHook(() => useDeleteTerm())

      result.current.deleteTerm(createdTerm)

      await waitFor(() =>
        expect(deleteTermAction).toHaveBeenCalledExactlyOnceWith(
          createdTerm.id,
        ),
      )
    })

    it('should call onSettled with variables and data when delete is success', async () => {
      const expectedData: ActionState<string, boolean> = {
        data: true,
      }
      let receivedArgs: Term | undefined
      let receivedData: ActionState<string, boolean> | undefined

      const { result } = renderHook(() =>
        useDeleteTerm((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteTerm(createdTerm)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
      expect(receivedArgs).toStrictEqual(createdTerm)
    })

    it('should call onSettled with variables and error when delete is failed', async () => {
      const expectedData: ActionState<string, boolean> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(deleteTermAction).mockResolvedValueOnce(expectedData)

      let receivedArgs: Term | undefined
      let receivedData: ActionState<string, boolean> | undefined

      const { result } = renderHook(() =>
        useDeleteTerm((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteTerm(createdTerm)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
      expect(receivedArgs).toStrictEqual(createdTerm)
    })

    it('should track pendingDeletion while mutation is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteTermAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useDeleteTerm())

      expect(result.current.pendingDeletion).toStrictEqual([])

      await act(async () => {
        result.current.deleteTerm(createdTerm)
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([createdTerm]),
      )

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([]),
      )
    })

    it('should invalidate terms query when delete is success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      const { result } = renderHook(() => useDeleteTerm())

      result.current.deleteTerm(createdTerm)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledExactlyOnceWith({ queryKey: ['terms'] }),
      )
    })

    it('should not invalidate queries when delete fails', async () => {
      vi.mocked(deleteTermAction).mockResolvedValueOnce({
        error: { status: 409, ...conflictError.error },
      })
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      let settled = false
      const { result } = renderHook(() =>
        useDeleteTerm(() => {
          settled = true
        }),
      )

      result.current.deleteTerm(createdTerm)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })

  describe('useUpdateTerm', () => {
    const updateRequest: UpdateTermRequest = {
      academicYearId: 'ay-1',
      name: 'Semester Ganjil',
      startDate: '2026-08-01',
      endDate: '2026-12-31',
      status: TermStatus.active,
    }
    const updatedTerm: Term = {
      id: 'term-1',
      ...updateRequest,
    }

    it('should call updateTermAction once', async () => {
      const { result } = renderHook(() => useUpdateTerm())

      result.current.updateTerm('term-1', updateRequest)

      await waitFor(() =>
        expect(updateTermAction).toHaveBeenCalledExactlyOnceWith(
          'term-1',
          updateRequest,
        ),
      )
    })

    it('should call onSettled with variables and data when update succeeds', async () => {
      const expectedArgs: UpdateTermVariables = {
        id: 'term-1',
        data: updateRequest,
      }
      const expectedData: ActionState<UpdateTermRequest, Term> = {
        data: updatedTerm,
      }
      let receivedArgs: UpdateTermVariables | undefined
      let receivedData: ActionState<UpdateTermRequest, Term> | undefined

      const { result } = renderHook(() =>
        useUpdateTerm((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateTerm('term-1', updateRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled with variables and error when update fails', async () => {
      const expectedArgs: UpdateTermVariables = {
        id: 'term-1',
        data: updateRequest,
      }
      const expectedData: ActionState<UpdateTermRequest, Term> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(updateTermAction).mockResolvedValueOnce(expectedData)

      let receivedArgs: UpdateTermVariables | undefined
      let receivedData: ActionState<UpdateTermRequest, Term> | undefined

      const { result } = renderHook(() =>
        useUpdateTerm((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateTerm('term-1', updateRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingUpdate while mutation is pending', async () => {
      let resolve!: (v: ActionState<UpdateTermRequest, Term>) => void
      vi.mocked(updateTermAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useUpdateTerm())

      expect(result.current.pendingUpdate).toStrictEqual([])

      await act(async () => {
        result.current.updateTerm('term-1', updateRequest)
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([
          { id: 'term-1', data: updateRequest },
        ]),
      )

      await act(async () => {
        resolve({ data: updatedTerm })
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([]),
      )
    })

    it('should invalidate terms query when update succeeds', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      const { result } = renderHook(() => useUpdateTerm())

      result.current.updateTerm('term-1', updateRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({ queryKey: ['terms'] }),
      )
    })

    it('should not invalidate queries when update fails', async () => {
      vi.mocked(updateTermAction).mockResolvedValueOnce({
        error: { status: 409, ...conflictError.error },
      })
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      let settled = false
      const { result } = renderHook(() =>
        useUpdateTerm(() => {
          settled = true
        }),
      )

      result.current.updateTerm('term-1', updateRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })

  describe('useTerm', () => {
    it('should not run query when id is undefined or null', () => {
      const { result: r1 } = renderHook(() => useTerm(undefined))
      expect(r1.current.term).toBeNull()
      expect(getTermByIdQuery).not.toHaveBeenCalled()

      const { result: r2 } = renderHook(() => useTerm(null))
      expect(r2.current.term).toBeNull()
      expect(getTermByIdQuery).not.toHaveBeenCalled()
    })

    it('should fetch term when id is provided', async () => {
      const { result } = renderHook(() => useTerm('term-1'))

      expect(getTermByIdQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        'term-1',
      )
      await waitFor(() =>
        expect(result.current.term).toStrictEqual(createdTerm),
      )
    })

    it('should set error when getTermByIdQuery fails', async () => {
      vi.mocked(getTermByIdQuery).mockResolvedValueOnce({
        error: { status: 500, ...internalError.error },
      })

      const { result } = renderHook(() => useTerm('term-1'))

      await waitFor(() =>
        expect(result.current.error).toStrictEqual({
          status: 500,
          ...internalError.error,
        }),
      )
    })

    it('should refetch when refresh is invoked', async () => {
      const { result } = renderHook(() => useTerm('term-1'))
      await waitFor(() => expect(result.current.term).toBeTruthy())

      result.current.refresh()

      await waitFor(() => expect(getTermByIdQuery).toHaveBeenCalledTimes(2))
    })

    it('should invoke onResult on success and error, and not when id is undefined', async () => {
      const onResultDisabled = vi.fn()
      renderHook(() => useTerm(undefined, { onResult: onResultDisabled }))
      expect(onResultDisabled).not.toHaveBeenCalled()

      const onResultSuccess = vi.fn()
      renderHook(() => useTerm('term-1', { onResult: onResultSuccess }))
      await waitFor(() =>
        expect(onResultSuccess).toHaveBeenCalledExactlyOnceWith(
          { data: createdTerm },
          { refresh: expect.any(Function) },
        ),
      )

      vi.mocked(getTermByIdQuery).mockResolvedValueOnce({
        error: { status: 500, ...internalError.error },
      })
      const onResultError = vi.fn()
      renderHook(() => useTerm('term-2', { onResult: onResultError }))
      await waitFor(() =>
        expect(onResultError).toHaveBeenCalledExactlyOnceWith(
          { error: { status: 500, ...internalError.error } },
          { refresh: expect.any(Function) },
        ),
      )
    })
  })
})
