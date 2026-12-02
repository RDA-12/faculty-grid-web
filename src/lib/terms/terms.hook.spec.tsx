import { afterEach, describe, expect, it, vi } from 'vitest'
import { useTerms } from './terms.hook'
import { TermStatus, type Term } from './term.types'
import { act, waitFor } from '@testing-library/react'
import { internalError } from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'
import { getTermsQuery, type GetTermsQueryResult } from './terms.query'
import type { PaginatedData } from '../common/pagination'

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
})
