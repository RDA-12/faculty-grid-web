import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useCourse,
  useCourses,
  useCreateCourse,
  useDeleteCourse,
  useUpdateCourse,
  type UpdateCourseVariables,
} from './courses.hook'
import type { PaginatedData } from '../common/pagination'
import { CourseDeliveryType, CourseType, type Course } from './course.types'
import {
  getCourseByIdQuery,
  getCoursesQuery,
  type GetCoursesQueryResult,
} from './courses.query'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'
import { queryClient } from '../common/query-client'
import {
  createCourseAction,
  deleteCourseAction,
  updateCourseAction,
} from './courses.action'
import type { CreateCourseRequest, UpdateCourseRequest } from './courses.schema'
import type { ActionState } from '../common/types'

vi.mock('./courses.query', () => ({
  getCoursesQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'id',
          code: 'IF101',
          name: 'Algoritma dan Pemrograman',
          credits: 3,
          semester: 1,
          courseType: 'mandatory',
          deliveryType: 'theory',
          programId: 'program-1',
        },
      ],
      pagination: {
        total: 1,
        page: 1,
        pageSize: 10,
      },
    },
  }),
  getCourseByIdQuery: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      code: 'IF101',
      name: 'Algoritma dan Pemrograman',
      credits: 3,
      semester: 1,
      courseType: 'mandatory',
      deliveryType: 'theory',
      programId: 'program-1',
    },
  }),
}))
vi.mock('./courses.action', () => ({
  createCourseAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      code: 'IF101',
      name: 'Algoritma dan Pemrograman',
      credits: 3,
      semester: 1,
      courseType: 'mandatory',
      deliveryType: 'theory',
      programId: 'program-1',
    },
  }),
  updateCourseAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      code: 'IF101',
      name: 'Algoritma dan Pemrograman Lanjut',
      credits: 3,
      semester: 1,
      courseType: 'mandatory',
      deliveryType: 'theory',
      programId: 'program-1',
    },
  }),
  deleteCourseAction: vi.fn().mockResolvedValue({
    data: true,
  }),
}))

describe('CourseHook', () => {
  const courses: PaginatedData<Course> = {
    data: [
      {
        id: 'id',
        code: 'IF101',
        name: 'Algoritma dan Pemrograman',
        credits: 3,
        semester: 1,
        courseType: CourseType.mandatory,
        deliveryType: CourseDeliveryType.theory,
        programId: 'program-1',
      },
    ],
    pagination: {
      total: 1,
      page: 1,
      pageSize: 10,
    },
  }

  const request: CreateCourseRequest = {
    programId: 'program-1',
    code: 'IF101',
    name: 'Algoritma dan Pemrograman',
    credits: 3,
    semester: 1,
    courseType: CourseType.mandatory,
    deliveryType: CourseDeliveryType.theory,
  }

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('useCourses', () => {
    it('should have courses set when initialState have it and not run getCoursesQuery', () => {
      const { result } = renderHook(() => useCourses({ data: courses }))

      expect(result.current.courses).toStrictEqual(courses)
      expect(getCoursesQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState have it and not run getCoursesQuery', async () => {
      const { result } = renderHook(() =>
        useCourses({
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
      expect(getCoursesQuery).not.toHaveBeenCalled()
    })

    it('should run getCoursesQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useCourses())

      expect(getCoursesQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.courses).toBeTruthy())
    })

    it('should run getCoursesQuery when initialState is empty with correct params', async () => {
      const params = {
        search: 'algoritma',
        programId: 'program-1',
        semester: 1,
        courseType: CourseType.mandatory,
        deliveryType: CourseDeliveryType.theory,
      }
      const { result } = renderHook(() => useCourses(undefined, params))

      expect(getCoursesQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        params,
      )
      await waitFor(() => expect(result.current.courses).toBeTruthy())
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve: (v: GetCoursesQueryResult) => void
        vi.mocked(getCoursesQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useCourses({ error: { status: 500, ...internalError.error } }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: courses })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getCoursesQuery once', async () => {
        const { result } = renderHook(() => useCourses())
        await waitFor(() => expect(result.current.courses).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(getCoursesQuery).toHaveBeenCalledTimes(2))
      })

      it('should set error when getCoursesQuery failed', async () => {
        vi.mocked(getCoursesQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useCourses())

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

  describe('useUpdateCourse', () => {
    const updateRequest: UpdateCourseRequest = {
      ...request,
      name: 'Algoritma dan Pemrograman Lanjut',
    }

    it('should call updateCourseAction once', async () => {
      const { result } = renderHook(() => useUpdateCourse())

      result.current.updateCourse('id', updateRequest)

      await waitFor(() =>
        expect(updateCourseAction).toHaveBeenCalledExactlyOnceWith(
          'id',
          updateRequest,
        ),
      )
    })

    it('should call onSettled and invalidate courses query when success', async () => {
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
      const expectedData: ActionState<UpdateCourseRequest, Course> = {
        data: {
          id: 'id',
          ...updateRequest,
        },
      }
      vi.mocked(updateCourseAction).mockResolvedValueOnce(expectedData)
      let receivedVars: UpdateCourseVariables
      let receivedData: ActionState<UpdateCourseRequest, Course>
      const { result } = renderHook(() =>
        useUpdateCourse((vars, data) => {
          receivedVars = vars
          receivedData = data
        }),
      )

      result.current.updateCourse('id', updateRequest)

      await waitFor(() =>
        expect(receivedVars).toStrictEqual({ id: 'id', data: updateRequest }),
      )
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['courses'] })
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<UpdateCourseRequest, Course> = {
        error: {
          status: 404,
          title: 'Not found',
          detail: 'Course not found',
        },
      }
      vi.mocked(updateCourseAction).mockResolvedValueOnce(expectedData)
      let receivedData: ActionState<UpdateCourseRequest, Course>
      const { result } = renderHook(() =>
        useUpdateCourse((_vars, data) => {
          receivedData = data
        }),
      )

      result.current.updateCourse('id', updateRequest)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingUpdate while mutation is pending', async () => {
      let resolve!: (v: ActionState<UpdateCourseRequest, Course>) => void
      vi.mocked(updateCourseAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useUpdateCourse())

      expect(result.current.pendingUpdate).toStrictEqual([])

      act(() => {
        result.current.updateCourse('id', updateRequest)
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([
          { id: 'id', data: updateRequest },
        ]),
      )

      await act(async () => {
        resolve({
          data: {
            id: 'id',
            ...updateRequest,
          },
        })
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([]),
      )
    })
  })

  describe('useDeleteCourse', () => {
    it('should call deleteCourseAction once', async () => {
      const { result } = renderHook(() => useDeleteCourse())

      result.current.deleteCourse({
        id: 'id',
        code: 'IF101',
        name: 'Algoritma dan Pemrograman',
        credits: 3,
        semester: 1,
        courseType: CourseType.mandatory,
        deliveryType: CourseDeliveryType.theory,
        programId: 'program-1',
      })

      await waitFor(() =>
        expect(deleteCourseAction).toHaveBeenCalledExactlyOnceWith('id'),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<string, boolean> = {
        data: true,
      }
      vi.mocked(deleteCourseAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: Course = {
        id: 'id',
        code: 'IF101',
        name: 'Algoritma dan Pemrograman',
        credits: 3,
        semester: 1,
        courseType: CourseType.mandatory,
        deliveryType: CourseDeliveryType.theory,
        programId: 'program-1',
      }
      let receivedArgs: Course
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteCourse((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteCourse(expectedArgs)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<string, boolean> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(deleteCourseAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: Course = {
        id: 'id',
        code: 'IF101',
        name: 'Algoritma dan Pemrograman',
        credits: 3,
        semester: 1,
        courseType: CourseType.mandatory,
        deliveryType: CourseDeliveryType.theory,
        programId: 'program-1',
      }
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteCourse((_args, data) => {
          receivedData = data
        }),
      )

      result.current.deleteCourse(expectedArgs)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingDeletion while mutation is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const course: Course = {
        id: 'id',
        code: 'IF101',
        name: 'Algoritma dan Pemrograman',
        credits: 3,
        semester: 1,
        courseType: CourseType.mandatory,
        deliveryType: CourseDeliveryType.theory,
        programId: 'program-1',
      }
      const { result } = renderHook(() => useDeleteCourse())

      expect(result.current.pendingDeletion).toStrictEqual([])

      act(() => {
        result.current.deleteCourse(course)
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([course]),
      )

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([]),
      )
    })
  })

  describe('useCourse', () => {
    it('should not run query when id is undefined or null', () => {
      const { result: r1 } = renderHook(() => useCourse(undefined))
      expect(r1.current.course).toBeNull()
      expect(getCourseByIdQuery).not.toHaveBeenCalled()

      const { result: r2 } = renderHook(() => useCourse(null))
      expect(r2.current.course).toBeNull()
      expect(getCourseByIdQuery).not.toHaveBeenCalled()
    })

    it('should fetch course when id is provided', async () => {
      const { result } = renderHook(() => useCourse('id'))

      expect(getCourseByIdQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        'id',
      )
      await waitFor(() =>
        expect(result.current.course).toStrictEqual(courses.data[0]),
      )
    })

    it('should set error when getCourseByIdQuery fails', async () => {
      vi.mocked(getCourseByIdQuery).mockResolvedValueOnce({
        error: { status: 500, ...internalError.error },
      })

      const { result } = renderHook(() => useCourse('id'))

      await waitFor(() =>
        expect(result.current.error).toStrictEqual({
          status: 500,
          ...internalError.error,
        }),
      )
    })

    it('should refetch when refresh is invoked', async () => {
      const { result } = renderHook(() => useCourse('id'))
      await waitFor(() => expect(result.current.course).toBeTruthy())

      result.current.refresh()

      await waitFor(() => expect(getCourseByIdQuery).toHaveBeenCalledTimes(2))
    })
  })
})
