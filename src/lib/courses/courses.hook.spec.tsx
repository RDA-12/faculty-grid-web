import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCreateCourse } from './courses.hook'
import { CourseType, type Course } from './course.types'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'
import { createCourseAction } from './courses.action'
import type { CreateCourseRequest } from './courses.schema'
import type { ActionState } from '../common/types'

vi.mock('./courses.action', () => ({
  createCourseAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      code: 'IF101',
      name: 'Algoritma dan Pemrograman',
      credits: 3,
      semester: 1,
      courseType: 'mandatory',
      programId: 'program-1',
    },
  }),
}))

describe('CourseHook', () => {
  const request: CreateCourseRequest = {
    programId: 'program-1',
    code: 'IF101',
    name: 'Algoritma dan Pemrograman',
    credits: 3,
    semester: 1,
    courseType: CourseType.mandatory,
  }

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('useCreateCourse', () => {
    it('should call createCourseAction once', async () => {
      const { result } = renderHook(() => useCreateCourse())

      result.current.createCourse(request)

      await waitFor(() =>
        expect(createCourseAction).toHaveBeenCalledExactlyOnceWith(request),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<CreateCourseRequest, Course> = {
        data: {
          id: 'id',
          ...request,
        },
      }
      vi.mocked(createCourseAction).mockResolvedValueOnce(expectedData)
      let receivedArgs: CreateCourseRequest
      let receivedData: ActionState<CreateCourseRequest, Course>
      const { result } = renderHook(() =>
        useCreateCourse((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createCourse(request)

      await waitFor(() => expect(receivedArgs).toStrictEqual(request))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<CreateCourseRequest, Course> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createCourseAction).mockResolvedValueOnce(expectedData)
      let receivedData: ActionState<CreateCourseRequest, Course>
      const { result } = renderHook(() =>
        useCreateCourse((_args, data) => {
          receivedData = data
        }),
      )

      result.current.createCourse(request)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingCreation while mutation is pending', async () => {
      let resolve!: (v: ActionState<CreateCourseRequest, Course>) => void
      vi.mocked(createCourseAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useCreateCourse())

      expect(result.current.pendingCreation).toStrictEqual([])

      act(() => {
        result.current.createCourse(request)
      })

      await waitFor(() =>
        expect(result.current.pendingCreation).toStrictEqual([request]),
      )

      await act(async () => {
        resolve({
          data: {
            id: 'id',
            ...request,
          },
        })
      })

      await waitFor(() =>
        expect(result.current.pendingCreation).toStrictEqual([]),
      )
    })
  })
})
