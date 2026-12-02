import { afterEach, describe, expect, it, vi } from 'vitest'
import { useDeleteTerm, useTerms } from './terms.hook'
import { TermStatus, type Term } from './term.types'
import { act, waitFor } from '@testing-library/react'
import {
  conflictError,
  internalError,
} from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'
import { deleteTermAction } from './terms.action'
import type { ActionState } from '../common/types'
import { getTermsQuery, type GetTermsQueryResult } from './terms.query'
import type { PaginatedData } from '../common/pagination'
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
}))

vi.mock('./terms.action', () => ({
  deleteTermAction: vi.fn().mockResolvedValue({
    data: true,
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
})
