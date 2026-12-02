import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useAcademicYear,
  useAcademicYears,
  useCreateAcademicYear,
  useDeleteAcademicYear,
  useUpdateAcademicYear,
  type CreateAcademicYearResult,
  type CreateAcademicYearVariables,
  type UpdateAcademicYearVariables,
} from './academic-years.hook'
import { AcademicYearStatus, type AcademicYear } from './academic-year.types'
import { TermStatus, type Term } from '../terms/term.types'
import { act, waitFor } from '@testing-library/react'
import {
  conflictError,
  internalError,
} from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'
import {
  createAcademicYearAction,
  deleteAcademicYearAction,
  updateAcademicYearAction,
} from './academic-years.action'
import type { ActionState } from '../common/types'
import {
  getAcademicYearByIdQuery,
  getAcademicYearsQuery,
  type GetAcademicYearsQueryResult,
} from './academic-years.query'
import { createTermAction } from '../terms/terms.action'
import type { CreateTermInput } from '../terms/terms.schema'
import type { UpdateAcademicYearRequest } from './academic-years.schema'
import type { PaginatedData } from '../common/pagination'
import { queryClient } from '../common/query-client'

const createdAcademicYear: AcademicYear = {
  id: 'ay-1',
  name: '2026/2027',
  startDate: '2026-08-01',
  endDate: '2027-07-31',
  status: AcademicYearStatus.planned,
}

const createdTerm1: Term = {
  id: 'term-1',
  academicYearId: 'ay-1',
  name: 'Semester Ganjil',
  startDate: '2026-08-01',
  endDate: '2026-12-31',
  status: TermStatus.planned,
}

const createdTerm2: Term = {
  id: 'term-2',
  academicYearId: 'ay-1',
  name: 'Semester Genap',
  startDate: '2027-01-15',
  endDate: '2027-06-30',
  status: TermStatus.planned,
}

vi.mock('./academic-years.query', () => ({
  getAcademicYearsQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'ay-1',
          name: '2026/2027',
          startDate: '2026-08-01',
          endDate: '2027-07-31',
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
  getAcademicYearByIdQuery: vi.fn().mockResolvedValue({
    data: {
      id: 'ay-1',
      name: '2026/2027',
      startDate: '2026-08-01',
      endDate: '2027-07-31',
      status: 'planned',
    },
  }),
}))

vi.mock('./academic-years.action', () => ({
  createAcademicYearAction: vi.fn().mockResolvedValue({
    data: {
      id: 'ay-1',
      name: '2026/2027',
      startDate: '2026-08-01',
      endDate: '2027-07-31',
      status: 'planned',
    },
  }),
  deleteAcademicYearAction: vi.fn().mockResolvedValue({
    data: true,
  }),
  updateAcademicYearAction: vi.fn().mockResolvedValue({
    data: {
      id: 'ay-1',
      name: '2026/2027',
      startDate: '2026-08-01',
      endDate: '2027-07-31',
      status: 'active',
    },
  }),
}))

vi.mock('../terms/terms.action', () => ({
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
}))

describe('AcademicYearsHook', () => {
  const baseRequest: CreateAcademicYearVariables = {
    name: '2026/2027',
    startDate: '2026-08-01',
    endDate: '2027-07-31',
    status: AcademicYearStatus.planned,
  }

  const termInputs: CreateTermInput[] = [
    {
      name: 'Semester Ganjil',
      startDate: '2026-08-01',
      endDate: '2026-12-31',
      status: TermStatus.planned,
    },
    {
      name: 'Semester Genap',
      startDate: '2027-01-15',
      endDate: '2027-06-30',
      status: TermStatus.planned,
    },
  ]

  const academicYears: PaginatedData<AcademicYear> = {
    data: [createdAcademicYear],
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

  describe('useAcademicYears', () => {
    it('should have academicYears set when initialState has it and not run getAcademicYearsQuery', () => {
      const { result } = renderHook(() =>
        useAcademicYears({ data: academicYears }),
      )

      expect(result.current.academicYears).toStrictEqual(academicYears)
      expect(getAcademicYearsQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState has it and not run getAcademicYearsQuery', () => {
      const { result } = renderHook(() =>
        useAcademicYears({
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
      expect(getAcademicYearsQuery).not.toHaveBeenCalled()
    })

    it('should run getAcademicYearsQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useAcademicYears())

      expect(getAcademicYearsQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.academicYears).toBeTruthy())
    })

    it('should run getAcademicYearsQuery when initialState is empty with correct params', async () => {
      const { result } = renderHook(() =>
        useAcademicYears(undefined, {
          search: '2026',
          status: AcademicYearStatus.active,
        }),
      )

      expect(getAcademicYearsQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        { search: '2026', status: AcademicYearStatus.active },
      )
      await waitFor(() => expect(result.current.academicYears).toBeTruthy())
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve!: (v: GetAcademicYearsQueryResult) => void
        vi.mocked(getAcademicYearsQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useAcademicYears({
            error: { status: 500, ...internalError.error },
          }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: academicYears })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getAcademicYearsQuery once on refresh', async () => {
        const { result } = renderHook(() => useAcademicYears())
        await waitFor(() => expect(result.current.academicYears).toBeTruthy())

        result.current.refresh()

        await waitFor(() =>
          expect(getAcademicYearsQuery).toHaveBeenCalledTimes(2),
        )
      })

      it('should set error when getAcademicYearsQuery failed on refresh', async () => {
        vi.mocked(getAcademicYearsQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useAcademicYears())

        await waitFor(() => expect(result.current.error).toBeTruthy())
      })
    })
  })

  describe('useCreateAcademicYear', () => {
    it('should call createAcademicYearAction once and not call createTermAction when no terms provided', async () => {
      const { result } = renderHook(() => useCreateAcademicYear())

      result.current.createAcademicYear(baseRequest)

      await waitFor(() =>
        expect(createAcademicYearAction).toHaveBeenCalledExactlyOnceWith(
          baseRequest,
        ),
      )
      expect(createTermAction).not.toHaveBeenCalled()
    })

    it('should call createAcademicYearAction then createTermAction for each term with returned academicYear.id', async () => {
      vi.mocked(createTermAction)
        .mockResolvedValueOnce({ data: createdTerm1 })
        .mockResolvedValueOnce({ data: createdTerm2 })

      let receivedData: CreateAcademicYearResult | undefined
      const { result } = renderHook(() =>
        useCreateAcademicYear((_args, res) => {
          receivedData = res
        }),
      )

      result.current.createAcademicYear({
        ...baseRequest,
        terms: termInputs,
      })

      await waitFor(() => expect(receivedData).toBeDefined())
      expect(createAcademicYearAction).toHaveBeenCalledExactlyOnceWith(
        baseRequest,
      )
      expect(createTermAction).toHaveBeenCalledTimes(2)
      expect(createTermAction).toHaveBeenNthCalledWith(1, {
        academicYearId: createdAcademicYear.id,
        ...termInputs[0],
      })
      expect(createTermAction).toHaveBeenNthCalledWith(2, {
        academicYearId: createdAcademicYear.id,
        ...termInputs[1],
      })
      expect(receivedData).toStrictEqual({
        data: {
          academicYear: createdAcademicYear,
          createdTerms: [createdTerm1, createdTerm2],
          failedTerms: [],
        },
      })
    })

    it('should not call createTermAction when createAcademicYearAction fails with 409', async () => {
      const conflictRes = {
        error: {
          status: 409,
          title: 'Tahun akademik aktif sudah ada',
          detail:
            'Tidak dapat mengaktifkan lebih dari satu tahun akademik secara bersamaan',
        },
      }
      vi.mocked(createAcademicYearAction).mockResolvedValueOnce(conflictRes)

      let receivedArgs: CreateAcademicYearVariables | undefined
      let receivedData: CreateAcademicYearResult | undefined
      const { result } = renderHook(() =>
        useCreateAcademicYear((args, res) => {
          receivedArgs = args
          receivedData = res
        }),
      )

      const vars: CreateAcademicYearVariables = {
        ...baseRequest,
        status: AcademicYearStatus.active,
        terms: termInputs,
      }
      result.current.createAcademicYear(vars)

      await waitFor(() => expect(receivedData).toStrictEqual(conflictRes))
      expect(receivedArgs).toStrictEqual(vars)
      expect(createTermAction).not.toHaveBeenCalled()
    })

    it('should attempt all terms and return createdTerms and failedTerms on partial failure', async () => {
      const termErrorRes = {
        error: {
          status: 409,
          ...conflictError.error,
        },
      }
      vi.mocked(createTermAction)
        .mockResolvedValueOnce(termErrorRes)
        .mockResolvedValueOnce({ data: createdTerm2 })

      let receivedData: CreateAcademicYearResult | undefined
      const { result } = renderHook(() =>
        useCreateAcademicYear((_args, res) => {
          receivedData = res
        }),
      )

      result.current.createAcademicYear({
        ...baseRequest,
        terms: termInputs,
      })

      await waitFor(() => expect(receivedData).toBeDefined())
      expect(createTermAction).toHaveBeenCalledTimes(2)
      expect(receivedData).toStrictEqual({
        data: {
          academicYear: createdAcademicYear,
          createdTerms: [createdTerm2],
          failedTerms: [
            {
              termInput: termInputs[0],
              result: termErrorRes,
            },
          ],
        },
      })
    })

    it('should call onSettled with variables and data when create succeeds without terms', async () => {
      let receivedArgs: CreateAcademicYearVariables | undefined
      let receivedData: CreateAcademicYearResult | undefined

      const { result } = renderHook(() =>
        useCreateAcademicYear((args, res) => {
          receivedArgs = args
          receivedData = res
        }),
      )

      result.current.createAcademicYear(baseRequest)

      await waitFor(() =>
        expect(receivedData).toStrictEqual({
          data: {
            academicYear: createdAcademicYear,
            createdTerms: [],
            failedTerms: [],
          },
        }),
      )
      expect(receivedArgs).toStrictEqual(baseRequest)
    })

    it('should call onSettled with variables and error when create fails', async () => {
      const errorRes = {
        error: { status: 500, ...internalError.error },
      }
      vi.mocked(createAcademicYearAction).mockResolvedValueOnce(errorRes)

      let receivedArgs: CreateAcademicYearVariables | undefined
      let receivedData: CreateAcademicYearResult | undefined

      const { result } = renderHook(() =>
        useCreateAcademicYear((args, res) => {
          receivedArgs = args
          receivedData = res
        }),
      )

      result.current.createAcademicYear(baseRequest)

      await waitFor(() => expect(receivedData).toStrictEqual(errorRes))
      expect(receivedArgs).toStrictEqual(baseRequest)
    })

    it('should track pendingCreation while mutation is pending', async () => {
      let resolve!: (v: { data: AcademicYear }) => void
      vi.mocked(createAcademicYearAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useCreateAcademicYear())

      expect(result.current.pendingCreation).toStrictEqual([])

      await act(async () => {
        result.current.createAcademicYear(baseRequest)
      })

      await waitFor(() =>
        expect(result.current.pendingCreation).toStrictEqual([baseRequest]),
      )

      await act(async () => {
        resolve({ data: createdAcademicYear })
      })

      await waitFor(() =>
        expect(result.current.pendingCreation).toStrictEqual([]),
      )
    })

    it('should invalidate academic-years query only when created without terms', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      const { result } = renderHook(() => useCreateAcademicYear())

      result.current.createAcademicYear(baseRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledExactlyOnceWith({
          queryKey: ['academic-years'],
        }),
      )
    })

    it('should invalidate both academic-years and terms queries when terms are created', async () => {
      vi.mocked(createTermAction).mockResolvedValueOnce({ data: createdTerm1 })
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      const { result } = renderHook(() => useCreateAcademicYear())

      result.current.createAcademicYear({
        ...baseRequest,
        terms: [termInputs[0]],
      })

      await waitFor(() => expect(spy).toHaveBeenCalledTimes(2))
      expect(spy).toHaveBeenNthCalledWith(1, { queryKey: ['academic-years'] })
      expect(spy).toHaveBeenNthCalledWith(2, { queryKey: ['terms'] })
    })

    it('should not invalidate queries when academic year creation fails', async () => {
      vi.mocked(createAcademicYearAction).mockResolvedValueOnce({
        error: { status: 409, ...conflictError.error },
      })
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      let settled = false
      const { result } = renderHook(() =>
        useCreateAcademicYear(() => {
          settled = true
        }),
      )

      result.current.createAcademicYear(baseRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })

  describe('useDeleteAcademicYear', () => {
    it('should call deleteAcademicYearAction once', async () => {
      const { result } = renderHook(() => useDeleteAcademicYear())

      result.current.deleteAcademicYear(createdAcademicYear)

      await waitFor(() =>
        expect(deleteAcademicYearAction).toHaveBeenCalledExactlyOnceWith(
          createdAcademicYear.id,
        ),
      )
    })

    it('should call onSettled with variables and data when delete is success', async () => {
      const expectedData: ActionState<string, boolean> = {
        data: true,
      }
      let receivedArgs: AcademicYear | undefined
      let receivedData: ActionState<string, boolean> | undefined

      const { result } = renderHook(() =>
        useDeleteAcademicYear((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteAcademicYear(createdAcademicYear)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
      expect(receivedArgs).toStrictEqual(createdAcademicYear)
    })

    it('should call onSettled with variables and error when delete is failed', async () => {
      const expectedData: ActionState<string, boolean> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(deleteAcademicYearAction).mockResolvedValueOnce(expectedData)

      let receivedArgs: AcademicYear | undefined
      let receivedData: ActionState<string, boolean> | undefined

      const { result } = renderHook(() =>
        useDeleteAcademicYear((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteAcademicYear(createdAcademicYear)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
      expect(receivedArgs).toStrictEqual(createdAcademicYear)
    })

    it('should track pendingDeletion while mutation is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteAcademicYearAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useDeleteAcademicYear())

      expect(result.current.pendingDeletion).toStrictEqual([])

      await act(async () => {
        result.current.deleteAcademicYear(createdAcademicYear)
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([
          createdAcademicYear,
        ]),
      )

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([]),
      )
    })

    it('should invalidate academic-years and terms queries when delete is success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      const { result } = renderHook(() => useDeleteAcademicYear())

      result.current.deleteAcademicYear(createdAcademicYear)

      await waitFor(() => expect(spy).toHaveBeenCalledTimes(2))
      expect(spy).toHaveBeenNthCalledWith(1, { queryKey: ['academic-years'] })
      expect(spy).toHaveBeenNthCalledWith(2, { queryKey: ['terms'] })
    })

    it('should not invalidate queries when delete fails', async () => {
      vi.mocked(deleteAcademicYearAction).mockResolvedValueOnce({
        error: { status: 409, ...conflictError.error },
      })
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      let settled = false
      const { result } = renderHook(() =>
        useDeleteAcademicYear(() => {
          settled = true
        }),
      )

      result.current.deleteAcademicYear(createdAcademicYear)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })

  describe('useUpdateAcademicYear', () => {
    const updateRequest: UpdateAcademicYearRequest = {
      name: '2026/2027',
      startDate: '2026-08-01',
      endDate: '2027-07-31',
      status: AcademicYearStatus.active,
    }
    const updatedAcademicYear: AcademicYear = {
      id: 'ay-1',
      ...updateRequest,
    }

    it('should call updateAcademicYearAction once', async () => {
      const { result } = renderHook(() => useUpdateAcademicYear())

      result.current.updateAcademicYear('ay-1', updateRequest)

      await waitFor(() =>
        expect(updateAcademicYearAction).toHaveBeenCalledExactlyOnceWith(
          'ay-1',
          updateRequest,
        ),
      )
    })

    it('should call onSettled with variables and data when update succeeds', async () => {
      const expectedArgs: UpdateAcademicYearVariables = {
        id: 'ay-1',
        data: updateRequest,
      }
      const expectedData: ActionState<UpdateAcademicYearRequest, AcademicYear> =
        {
          data: updatedAcademicYear,
        }
      let receivedArgs: UpdateAcademicYearVariables | undefined
      let receivedData:
        ActionState<UpdateAcademicYearRequest, AcademicYear> | undefined

      const { result } = renderHook(() =>
        useUpdateAcademicYear((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateAcademicYear('ay-1', updateRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled with variables and error when update fails', async () => {
      const expectedArgs: UpdateAcademicYearVariables = {
        id: 'ay-1',
        data: updateRequest,
      }
      const expectedData: ActionState<UpdateAcademicYearRequest, AcademicYear> =
        {
          error: {
            status: 500,
            ...internalError.error,
          },
        }
      vi.mocked(updateAcademicYearAction).mockResolvedValueOnce(expectedData)

      let receivedArgs: UpdateAcademicYearVariables | undefined
      let receivedData:
        ActionState<UpdateAcademicYearRequest, AcademicYear> | undefined

      const { result } = renderHook(() =>
        useUpdateAcademicYear((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateAcademicYear('ay-1', updateRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingUpdate while mutation is pending', async () => {
      let resolve!: (
        v: ActionState<UpdateAcademicYearRequest, AcademicYear>,
      ) => void
      vi.mocked(updateAcademicYearAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useUpdateAcademicYear())

      expect(result.current.pendingUpdate).toStrictEqual([])

      await act(async () => {
        result.current.updateAcademicYear('ay-1', updateRequest)
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([
          { id: 'ay-1', data: updateRequest },
        ]),
      )

      await act(async () => {
        resolve({ data: updatedAcademicYear })
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([]),
      )
    })

    it('should invalidate academic-years query when update succeeds', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      const { result } = renderHook(() => useUpdateAcademicYear())

      result.current.updateAcademicYear('ay-1', updateRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({ queryKey: ['academic-years'] }),
      )
    })

    it('should not invalidate queries when update fails', async () => {
      vi.mocked(updateAcademicYearAction).mockResolvedValueOnce({
        error: { status: 409, ...conflictError.error },
      })
      const spy = vi.spyOn(queryClient, 'invalidateQueries')

      let settled = false
      const { result } = renderHook(() =>
        useUpdateAcademicYear(() => {
          settled = true
        }),
      )

      result.current.updateAcademicYear('ay-1', updateRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })

  describe('useAcademicYear', () => {
    it('should not run query when id is undefined or null', () => {
      const { result: r1 } = renderHook(() => useAcademicYear(undefined))
      expect(r1.current.academicYear).toBeNull()
      expect(getAcademicYearByIdQuery).not.toHaveBeenCalled()

      const { result: r2 } = renderHook(() => useAcademicYear(null))
      expect(r2.current.academicYear).toBeNull()
      expect(getAcademicYearByIdQuery).not.toHaveBeenCalled()
    })

    it('should fetch academic year when id is provided', async () => {
      const { result } = renderHook(() => useAcademicYear('ay-1'))

      expect(getAcademicYearByIdQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        'ay-1',
      )
      await waitFor(() =>
        expect(result.current.academicYear).toStrictEqual(createdAcademicYear),
      )
    })

    it('should set error when getAcademicYearByIdQuery fails', async () => {
      vi.mocked(getAcademicYearByIdQuery).mockResolvedValueOnce({
        error: { status: 500, ...internalError.error },
      })

      const { result } = renderHook(() => useAcademicYear('ay-1'))

      await waitFor(() =>
        expect(result.current.error).toStrictEqual({
          status: 500,
          ...internalError.error,
        }),
      )
    })

    it('should refetch when refresh is invoked', async () => {
      const { result } = renderHook(() => useAcademicYear('ay-1'))
      await waitFor(() => expect(result.current.academicYear).toBeTruthy())

      result.current.refresh()

      await waitFor(() =>
        expect(getAcademicYearByIdQuery).toHaveBeenCalledTimes(2),
      )
    })
  })
})
