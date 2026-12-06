import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useCourseOfferings,
  useCreateCourseOffering,
  useDeleteCourseOffering,
  useUpdateCourseOffering,
  type UpdateCourseOfferingVariables,
} from './course-offerings.hook'
import type { CourseOffering } from './course-offering.types'
import { act, waitFor } from '@testing-library/react'
import { internalError } from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'
import {
  createCourseOfferingAction,
  deleteCourseOfferingAction,
  updateCourseOfferingAction,
} from './course-offerings.action'
import {
  getCourseOfferingsQuery,
  type GetCourseOfferingsQueryResult,
} from './course-offerings.query'
import type {
  CreateCourseOfferingRequest,
  UpdateCourseOfferingRequest,
} from './course-offerings.schema'
import type { ActionState } from '../common/types'
import type { PaginatedData } from '../common/pagination'
import { queryClient } from '../common/query-client'

vi.mock('./course-offerings.query', () => ({
  getCourseOfferingsQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'id',
          termId: 'term-1',
          course: {
            id: 'course-1',
            name: 'Algoritma dan Pemrograman',
          },
          name: 'Kelas A',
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

vi.mock('./course-offerings.action', () => ({
  createCourseOfferingAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      termId: 'term-1',
      course: {
        id: 'course-1',
        name: 'Algoritma dan Pemrograman',
      },
      name: 'Kelas A',
    },
  }),
  deleteCourseOfferingAction: vi.fn().mockResolvedValue({
    data: true,
  }),
  updateCourseOfferingAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      termId: 'term-1',
      course: {
        id: 'course-1',
        name: 'Algoritma dan Pemrograman',
      },
      name: 'Kelas B',
    },
  }),
}))

describe('CourseOfferingsHook', () => {
  const courseOfferings: PaginatedData<CourseOffering> = {
    data: [
      {
        id: 'id',
        termId: 'term-1',
        course: {
          id: 'course-1',
          name: 'Algoritma dan Pemrograman',
        },
        name: 'Kelas A',
      },
    ],
    pagination: {
      total: 1,
      page: 1,
      pageSize: 10,
    },
  }
  const createRequest: CreateCourseOfferingRequest = {
    termId: 'term-1',
    courseId: 'course-1',
    name: 'Kelas A',
  }

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  describe('useCourseOfferings', () => {
    it('should have courseOfferings set when initialState have it and not run getCourseOfferingsQuery', () => {
      const { result } = renderHook(() =>
        useCourseOfferings({ data: courseOfferings }),
      )

      expect(result.current.courseOfferings).toStrictEqual(courseOfferings)
      expect(getCourseOfferingsQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState have it and not run getCourseOfferingsQuery', async () => {
      const { result } = renderHook(() =>
        useCourseOfferings({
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
      expect(getCourseOfferingsQuery).not.toHaveBeenCalled()
    })

    it('should run getCourseOfferingsQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useCourseOfferings())

      expect(getCourseOfferingsQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.courseOfferings).toBeTruthy())
    })

    it('should run getCourseOfferingsQuery when initialState is empty with correct params', async () => {
      const { result } = renderHook(() =>
        useCourseOfferings(undefined, { search: 'kelas' }),
      )

      expect(getCourseOfferingsQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        {
          search: 'kelas',
        },
      )
      await waitFor(() => expect(result.current.courseOfferings).toBeTruthy())
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve: (v: GetCourseOfferingsQueryResult) => void
        vi.mocked(getCourseOfferingsQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useCourseOfferings({
            error: { status: 500, ...internalError.error },
          }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: courseOfferings })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getCourseOfferingsQuery once', async () => {
        const { result } = renderHook(() => useCourseOfferings())
        await waitFor(() => expect(result.current.courseOfferings).toBeTruthy())

        result.current.refresh()

        await waitFor(() =>
          expect(getCourseOfferingsQuery).toHaveBeenCalledTimes(2),
        )
      })

      it('should set error when getCourseOfferingsQuery failed', async () => {
        vi.mocked(getCourseOfferingsQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useCourseOfferings())

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() =>
          expect(result.current.error).toStrictEqual({
            ...internalError.error,
            status: 500,
          }),
        )
      })
    })

    describe('onResult', () => {
      it('should invoke onResult with initialState error and after fetch', async () => {
        const onResultInitial = vi.fn()
        renderHook(() =>
          useCourseOfferings(
            { error: { status: 401, ...internalError.error } },
            undefined,
            { onResult: onResultInitial },
          ),
        )

        expect(onResultInitial).toHaveBeenCalledExactlyOnceWith(
          { error: { status: 401, ...internalError.error } },
          { refresh: expect.any(Function) },
        )

        const onResultFetched = vi.fn()
        renderHook(() =>
          useCourseOfferings(undefined, undefined, {
            onResult: onResultFetched,
          }),
        )

        await waitFor(() =>
          expect(onResultFetched).toHaveBeenCalledExactlyOnceWith(
            { data: courseOfferings },
            { refresh: expect.any(Function) },
          ),
        )
      })
    })
  })

  describe('useCreateCourseOffering', () => {
    it('should calls createCourseOfferingAction once', async () => {
      const { result } = renderHook(() => useCreateCourseOffering())

      result.current.createCourseOffering(createRequest)

      await waitFor(() =>
        expect(createCourseOfferingAction).toHaveBeenCalledExactlyOnceWith(
          createRequest,
        ),
      )
    })

    it('should calls onSettled when success', async () => {
      const expectedData: ActionState<
        CreateCourseOfferingRequest,
        CourseOffering
      > = {
        data: {
          id: 'id',
          termId: createRequest.termId,
          name: createRequest.name,
          course: {
            id: createRequest.courseId,
            name: 'Algoritma dan Pemrograman',
          },
        },
      }
      vi.mocked(createCourseOfferingAction).mockResolvedValueOnce(expectedData)
      let receivedArgs: CreateCourseOfferingRequest
      let receivedData: ActionState<CreateCourseOfferingRequest, CourseOffering>
      const { result } = renderHook(() =>
        useCreateCourseOffering((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createCourseOffering(createRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(createRequest))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should calls onSettled when failed', async () => {
      const expectedData: ActionState<
        CreateCourseOfferingRequest,
        CourseOffering
      > = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createCourseOfferingAction).mockResolvedValueOnce(expectedData)
      let receivedArgs: CreateCourseOfferingRequest
      let receivedData: ActionState<CreateCourseOfferingRequest, CourseOffering>
      const { result } = renderHook(() =>
        useCreateCourseOffering((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createCourseOffering(createRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(createRequest))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should update pendingCreation list when called', async () => {
      let resolve!: (
        v: ActionState<CreateCourseOfferingRequest, CourseOffering>,
      ) => void
      vi.mocked(createCourseOfferingAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useCreateCourseOffering())

      expect(result.current.pendingCreation.length).toBe(0)

      result.current.createCourseOffering(createRequest)

      await waitFor(() => expect(result.current.pendingCreation.length).toBe(1))

      await act(async () => {
        resolve({
          data: {
            id: 'id',
            termId: createRequest.termId,
            name: createRequest.name,
            course: {
              id: createRequest.courseId,
              name: 'Algoritma dan Pemrograman',
            },
          },
        })
      })

      await waitFor(() => expect(result.current.pendingCreation.length).toBe(0))
    })

    it('should invalidate course-offerings query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useCreateCourseOffering())

      result.current.createCourseOffering(createRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({ queryKey: ['course-offerings'] }),
      )
    })
  })

  describe('useDeleteCourseOffering', () => {
    const courseOffering: CourseOffering = {
      id: 'id',
      termId: 'term-1',
      course: {
        id: 'course-1',
        name: 'Algoritma dan Pemrograman',
      },
      name: 'Kelas A',
    }

    it('should call deleteCourseOfferingAction once', async () => {
      const { result } = renderHook(() => useDeleteCourseOffering())

      result.current.deleteCourseOffering(courseOffering)

      await waitFor(() =>
        expect(deleteCourseOfferingAction).toHaveBeenCalledExactlyOnceWith(
          'id',
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<string, boolean> = {
        data: true,
      }
      vi.mocked(deleteCourseOfferingAction).mockResolvedValueOnce(expectedData)
      let receivedArgs: CourseOffering
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteCourseOffering((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteCourseOffering(courseOffering)

      await waitFor(() => expect(receivedArgs).toStrictEqual(courseOffering))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<string, boolean> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(deleteCourseOfferingAction).mockResolvedValueOnce(expectedData)
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteCourseOffering((_args, data) => {
          receivedData = data
        }),
      )

      result.current.deleteCourseOffering(courseOffering)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingDeletion while mutation is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseOfferingAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useDeleteCourseOffering())

      expect(result.current.pendingDeletion).toStrictEqual([])

      act(() => {
        result.current.deleteCourseOffering(courseOffering)
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([courseOffering]),
      )

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([]),
      )
    })

    it('should invalidate course-offerings query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useDeleteCourseOffering())

      result.current.deleteCourseOffering(courseOffering)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({ queryKey: ['course-offerings'] }),
      )
    })
  })

  describe('useUpdateCourseOffering', () => {
    const updateRequest: UpdateCourseOfferingRequest = {
      termId: 'term-1',
      courseId: 'course-1',
      name: 'Kelas B',
    }

    it('should call updateCourseOfferingAction once', async () => {
      const { result } = renderHook(() => useUpdateCourseOffering())

      result.current.updateCourseOffering('id', updateRequest)

      await waitFor(() =>
        expect(updateCourseOfferingAction).toHaveBeenCalledExactlyOnceWith(
          'id',
          updateRequest,
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<
        UpdateCourseOfferingRequest,
        CourseOffering
      > = {
        data: {
          id: 'id',
          termId: updateRequest.termId,
          name: updateRequest.name,
          course: {
            id: updateRequest.courseId,
            name: 'Algoritma dan Pemrograman',
          },
        },
      }
      vi.mocked(updateCourseOfferingAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: UpdateCourseOfferingVariables = {
        id: 'id',
        data: updateRequest,
      }
      let receivedArgs: UpdateCourseOfferingVariables
      let receivedData: ActionState<UpdateCourseOfferingRequest, CourseOffering>
      const { result } = renderHook(() =>
        useUpdateCourseOffering((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateCourseOffering(expectedArgs.id, expectedArgs.data)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<
        UpdateCourseOfferingRequest,
        CourseOffering
      > = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(updateCourseOfferingAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: UpdateCourseOfferingVariables = {
        id: 'id',
        data: updateRequest,
      }
      let receivedArgs: UpdateCourseOfferingVariables
      let receivedData: ActionState<UpdateCourseOfferingRequest, CourseOffering>
      const { result } = renderHook(() =>
        useUpdateCourseOffering((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateCourseOffering(expectedArgs.id, expectedArgs.data)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingUpdate while mutation is pending', async () => {
      let resolve!: (
        v: ActionState<UpdateCourseOfferingRequest, CourseOffering>,
      ) => void
      vi.mocked(updateCourseOfferingAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useUpdateCourseOffering())

      expect(result.current.pendingUpdate).toStrictEqual([])

      act(() => {
        result.current.updateCourseOffering('id', updateRequest)
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([
          { id: 'id', data: updateRequest },
        ]),
      )

      await act(async () => {
        resolve({ data: courseOfferings.data[0]! })
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([]),
      )
    })

    it('should invalidate course-offerings query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useUpdateCourseOffering())

      result.current.updateCourseOffering('id', updateRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({ queryKey: ['course-offerings'] }),
      )
    })
  })
})
