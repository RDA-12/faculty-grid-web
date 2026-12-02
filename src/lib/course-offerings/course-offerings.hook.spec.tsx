import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCreateCourseOffering } from './course-offerings.hook'
import type { CourseOffering } from './course-offering.types'
import { act, waitFor } from '@testing-library/react'
import { internalError } from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'
import { createCourseOfferingAction } from './course-offerings.action'
import type { CreateCourseOfferingRequest } from './course-offerings.schema'
import type { ActionState } from '../common/types'
import { queryClient } from '../common/query-client'

vi.mock('./course-offerings.action', () => ({
  createCourseOfferingAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      termId: 'term-1',
      courseId: 'course-1',
      name: 'Kelas A',
    },
  }),
}))

describe('CourseOfferingsHook', () => {
  const createRequest: CreateCourseOfferingRequest = {
    termId: 'term-1',
    courseId: 'course-1',
    name: 'Kelas A',
  }

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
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
          ...createRequest,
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
        resolve({ data: { id: 'id', ...createRequest } })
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
})
