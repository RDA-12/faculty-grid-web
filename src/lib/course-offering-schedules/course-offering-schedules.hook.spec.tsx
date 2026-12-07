import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, waitFor } from '@testing-library/react'
import {
  useCourseOfferingSchedules,
  useCreateCourseOfferingSchedule,
  useDeleteCourseOfferingSchedule,
  useUpdateCourseOfferingSchedule,
  type CreateCourseOfferingScheduleResult,
  type CreateCourseOfferingScheduleVariables,
  type UpdateCourseOfferingScheduleVariables,
} from './course-offering-schedules.hook'
import type { CourseOfferingSchedule } from './course-offering-schedule.types'
import {
  createCourseOfferingScheduleAction,
  deleteCourseOfferingScheduleAction,
  updateCourseOfferingScheduleAction,
} from './course-offering-schedules.action'
import {
  getCourseOfferingSchedulesQuery,
  type GetCourseOfferingSchedulesQueryResult,
} from './course-offering-schedules.query'
import type {
  CreateCourseOfferingScheduleRequest,
  UpdateCourseOfferingScheduleRequest,
} from './course-offering-schedules.schema'
import { createCourseOfferingAction } from '../course-offerings/course-offerings.action'
import type { CourseOffering } from '../course-offerings/course-offering.types'
import type { CreateCourseOfferingRequest } from '../course-offerings/course-offerings.schema'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import { queryClient } from '../common/query-client'
import { internalError } from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'

vi.mock('./course-offering-schedules.query', () => ({
  getCourseOfferingSchedulesQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'id',
          courseOffering: {
            id: 'course-offering-1',
            name: 'Kelas A',
            courseId: 'course-1',
            courseName: 'Algoritma dan Pemrograman',
          },
          weekNumber: 1,
          date: '2026-12-08',
          startTime: '08:30',
          endTime: '10:00',
          lecturer: {
            id: 'lecturer-1',
            displayName: 'Dr. Budi Santoso, M.T.',
          },
          room: {
            id: 'room-1',
            name: 'Ruang 101',
          },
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

vi.mock('./course-offering-schedules.action', () => ({
  createCourseOfferingScheduleAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      courseOffering: {
        id: 'course-offering-1',
        name: 'Kelas A',
        courseId: 'course-1',
        courseName: 'Algoritma dan Pemrograman',
      },
      weekNumber: 1,
      date: '2026-12-08',
      startTime: '08:30',
      endTime: '10:00',
      lecturer: {
        id: 'lecturer-1',
        displayName: 'Dr. Budi Santoso, M.T.',
      },
      room: {
        id: 'room-1',
        name: 'Ruang 101',
      },
    },
  }),
  deleteCourseOfferingScheduleAction: vi.fn().mockResolvedValue({
    data: true,
  }),
  updateCourseOfferingScheduleAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      courseOffering: {
        id: 'course-offering-1',
        name: 'Kelas A',
        courseId: 'course-1',
        courseName: 'Algoritma dan Pemrograman',
      },
      weekNumber: 2,
      date: '2026-12-15',
      startTime: '10:00',
      endTime: '12:00',
      lecturer: {
        id: 'lecturer-1',
        displayName: 'Dr. Budi Santoso, M.T.',
      },
      room: {
        id: 'room-1',
        name: 'Ruang 101',
      },
    },
  }),
}))

vi.mock('../course-offerings/course-offerings.action', () => ({
  createCourseOfferingAction: vi.fn().mockResolvedValue({
    data: {
      id: 'created-offering-1',
      termId: 'term-1',
      name: 'Kelas A',
      course: {
        id: 'course-1',
        name: 'Algoritma dan Pemrograman',
      },
    },
  }),
}))

describe('CourseOfferingSchedulesHook', () => {
  const createRequest: CreateCourseOfferingScheduleRequest = {
    courseOfferingId: 'course-offering-1',
    weekNumber: 1,
    date: '2026-12-08',
    startTime: '08:30',
    endTime: '10:00',
    lecturerId: 'lecturer-1',
    roomId: 'room-1',
  }

  const createdScheduleFixture: CourseOfferingSchedule = {
    id: 'id',
    courseOffering: {
      id: createRequest.courseOfferingId,
      name: 'Kelas A',
      courseId: 'course-1',
      courseName: 'Algoritma dan Pemrograman',
    },
    weekNumber: createRequest.weekNumber,
    date: createRequest.date,
    startTime: createRequest.startTime,
    endTime: createRequest.endTime,
    lecturer: {
      id: createRequest.lecturerId,
      displayName: 'Dr. Budi Santoso, M.T.',
    },
    room: {
      id: createRequest.roomId,
      name: 'Ruang 101',
    },
  }

  const courseOfferingSchedules: PaginatedData<CourseOfferingSchedule> = {
    data: [createdScheduleFixture],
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

  describe('useCourseOfferingSchedules', () => {
    it('should have courseOfferingSchedules set when initialState has it and not run getCourseOfferingSchedulesQuery', () => {
      const { result } = renderHook(() =>
        useCourseOfferingSchedules({ data: courseOfferingSchedules }),
      )

      expect(result.current.courseOfferingSchedules).toStrictEqual(
        courseOfferingSchedules,
      )
      expect(getCourseOfferingSchedulesQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState has it and not run getCourseOfferingSchedulesQuery', () => {
      const { result } = renderHook(() =>
        useCourseOfferingSchedules({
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
      expect(getCourseOfferingSchedulesQuery).not.toHaveBeenCalled()
    })

    it('should run getCourseOfferingSchedulesQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useCourseOfferingSchedules())

      expect(getCourseOfferingSchedulesQuery).toHaveBeenCalledOnce()
      await waitFor(() =>
        expect(result.current.courseOfferingSchedules).toBeTruthy(),
      )
    })

    it('should run getCourseOfferingSchedulesQuery when initialState is empty with correct params', async () => {
      const params = {
        search: 'algoritma',
        dateFrom: '2026-12-01',
        dateTo: '2026-12-31',
      }
      const { result } = renderHook(() =>
        useCourseOfferingSchedules(undefined, params),
      )

      expect(getCourseOfferingSchedulesQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        params,
      )
      await waitFor(() =>
        expect(result.current.courseOfferingSchedules).toBeTruthy(),
      )
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve!: (v: GetCourseOfferingSchedulesQueryResult) => void
        vi.mocked(getCourseOfferingSchedulesQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useCourseOfferingSchedules({
            error: { status: 500, ...internalError.error },
          }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: courseOfferingSchedules })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getCourseOfferingSchedulesQuery again on refresh', async () => {
        const { result } = renderHook(() => useCourseOfferingSchedules())
        await waitFor(() =>
          expect(result.current.courseOfferingSchedules).toBeTruthy(),
        )

        result.current.refresh()

        await waitFor(() =>
          expect(getCourseOfferingSchedulesQuery).toHaveBeenCalledTimes(2),
        )
      })

      it('should set error when getCourseOfferingSchedulesQuery failed', async () => {
        vi.mocked(getCourseOfferingSchedulesQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useCourseOfferingSchedules())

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
          useCourseOfferingSchedules(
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
          useCourseOfferingSchedules(undefined, undefined, {
            onResult: onResultFetched,
          }),
        )

        await waitFor(() =>
          expect(onResultFetched).toHaveBeenCalledExactlyOnceWith(
            { data: courseOfferingSchedules },
            { refresh: expect.any(Function) },
          ),
        )
      })
    })
  })

  describe('useCreateCourseOfferingSchedule', () => {
    it('should call createCourseOfferingScheduleAction once', async () => {
      const { result } = renderHook(() => useCreateCourseOfferingSchedule())

      result.current.createCourseOfferingSchedule(createRequest)

      await waitFor(() =>
        expect(
          createCourseOfferingScheduleAction,
        ).toHaveBeenCalledExactlyOnceWith(createRequest),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<
        CreateCourseOfferingScheduleRequest,
        CourseOfferingSchedule
      > = {
        data: createdScheduleFixture,
      }
      vi.mocked(createCourseOfferingScheduleAction).mockResolvedValueOnce(
        expectedData,
      )
      let receivedArgs: CreateCourseOfferingScheduleVariables
      let receivedData: CreateCourseOfferingScheduleResult
      const { result } = renderHook(() =>
        useCreateCourseOfferingSchedule((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createCourseOfferingSchedule(createRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(createRequest))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<
        CreateCourseOfferingScheduleRequest,
        CourseOfferingSchedule
      > = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createCourseOfferingScheduleAction).mockResolvedValueOnce(
        expectedData,
      )
      let receivedArgs: CreateCourseOfferingScheduleVariables
      let receivedData: CreateCourseOfferingScheduleResult
      const { result } = renderHook(() =>
        useCreateCourseOfferingSchedule((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createCourseOfferingSchedule(createRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(createRequest))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should update pendingCreation list when called', async () => {
      let resolve!: (
        v: ActionState<
          CreateCourseOfferingScheduleRequest,
          CourseOfferingSchedule
        >,
      ) => void
      vi.mocked(createCourseOfferingScheduleAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useCreateCourseOfferingSchedule())

      expect(result.current.pendingCreation.length).toBe(0)

      result.current.createCourseOfferingSchedule(createRequest)

      await waitFor(() => expect(result.current.pendingCreation.length).toBe(1))

      await act(async () => {
        resolve({ data: createdScheduleFixture })
      })

      await waitFor(() => expect(result.current.pendingCreation.length).toBe(0))
    })

    it('should invalidate course-offering-schedules query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useCreateCourseOfferingSchedule())

      result.current.createCourseOfferingSchedule(createRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({
          queryKey: ['course-offering-schedules'],
        }),
      )
    })

    it('should not invalidate course-offering-schedules query when failed', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(createCourseOfferingScheduleAction).mockResolvedValueOnce({
        error: {
          status: 500,
          ...internalError.error,
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useCreateCourseOfferingSchedule(() => {
          settled = true
        }),
      )

      result.current.createCourseOfferingSchedule(createRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })

    describe('with newCourseOffering', () => {
      const newCourseOffering: CreateCourseOfferingRequest = {
        termId: 'term-1',
        courseId: 'course-1',
        name: 'Kelas A',
      }
      const createdOffering: CourseOffering = {
        id: 'created-offering-1',
        termId: 'term-1',
        name: 'Kelas A',
        course: {
          id: 'course-1',
          name: 'Algoritma dan Pemrograman',
        },
      }
      const chainedRequest: CreateCourseOfferingScheduleVariables = {
        newCourseOffering,
        weekNumber: 1,
        date: '2026-12-08',
        startTime: '08:30',
        endTime: '10:00',
        lecturerId: 'lecturer-1',
        roomId: 'room-1',
      }

      it('should create course offering first then create schedule and invalidate both queries on success', async () => {
        const spy = vi.spyOn(queryClient, 'invalidateQueries')
        const createdSchedule: CourseOfferingSchedule = {
          id: 'schedule-1',
          courseOffering: {
            id: createdOffering.id,
            name: createdOffering.name,
            courseId: createdOffering.course.id,
            courseName: createdOffering.course.name,
          },
          weekNumber: 1,
          date: '2026-12-08',
          startTime: '08:30',
          endTime: '10:00',
          lecturer: {
            id: 'lecturer-1',
            displayName: 'Dr. Budi Santoso, M.T.',
          },
          room: {
            id: 'room-1',
            name: 'Ruang 101',
          },
        }
        vi.mocked(createCourseOfferingAction).mockResolvedValueOnce({
          data: createdOffering,
        })
        vi.mocked(createCourseOfferingScheduleAction).mockResolvedValueOnce({
          data: createdSchedule,
        })

        let receivedData: CreateCourseOfferingScheduleResult | undefined
        const { result } = renderHook(() =>
          useCreateCourseOfferingSchedule((_args, data) => {
            receivedData = data
          }),
        )

        result.current.createCourseOfferingSchedule(chainedRequest)

        await waitFor(() =>
          expect(receivedData).toStrictEqual({
            data: createdSchedule,
            createdCourseOffering: createdOffering,
          }),
        )
        expect(createCourseOfferingAction).toHaveBeenCalledExactlyOnceWith(
          newCourseOffering,
        )
        expect(
          createCourseOfferingScheduleAction,
        ).toHaveBeenCalledExactlyOnceWith({
          courseOfferingId: createdOffering.id,
          weekNumber: 1,
          date: '2026-12-08',
          startTime: '08:30',
          endTime: '10:00',
          lecturerId: 'lecturer-1',
          roomId: 'room-1',
        })
        expect(spy).toHaveBeenCalledWith({ queryKey: ['course-offerings'] })
        expect(spy).toHaveBeenCalledWith({
          queryKey: ['course-offering-schedules'],
        })
      })

      it('should stop and not create schedule when course offering creation fails', async () => {
        const spy = vi.spyOn(queryClient, 'invalidateQueries')
        const offeringError = {
          error: {
            status: 409,
            title: 'Conflict',
            detail: 'Course offering already exists',
          },
        }
        vi.mocked(createCourseOfferingAction).mockResolvedValueOnce(
          offeringError,
        )

        let receivedData: CreateCourseOfferingScheduleResult | undefined
        const { result } = renderHook(() =>
          useCreateCourseOfferingSchedule((_args, data) => {
            receivedData = data
          }),
        )

        result.current.createCourseOfferingSchedule(chainedRequest)

        await waitFor(() => expect(receivedData).toStrictEqual(offeringError))
        expect(createCourseOfferingScheduleAction).not.toHaveBeenCalled()
        expect(spy).not.toHaveBeenCalled()
      })

      it('should return createdCourseOffering with error and invalidate only course-offerings when schedule fails', async () => {
        const spy = vi.spyOn(queryClient, 'invalidateQueries')
        const scheduleError = {
          error: {
            status: 409,
            title: 'Conflict',
            detail: 'Room already booked',
          },
        }
        vi.mocked(createCourseOfferingAction).mockResolvedValueOnce({
          data: createdOffering,
        })
        vi.mocked(createCourseOfferingScheduleAction).mockResolvedValueOnce(
          scheduleError,
        )

        let receivedData: CreateCourseOfferingScheduleResult | undefined
        const { result } = renderHook(() =>
          useCreateCourseOfferingSchedule((_args, data) => {
            receivedData = data
          }),
        )

        result.current.createCourseOfferingSchedule(chainedRequest)

        await waitFor(() =>
          expect(receivedData).toStrictEqual({
            ...scheduleError,
            createdCourseOffering: createdOffering,
          }),
        )
        expect(spy).toHaveBeenCalledWith({ queryKey: ['course-offerings'] })
        expect(spy).not.toHaveBeenCalledWith({
          queryKey: ['course-offering-schedules'],
        })
      })
    })
  })

  describe('useDeleteCourseOfferingSchedule', () => {
    it('should call deleteCourseOfferingScheduleAction once', async () => {
      const { result } = renderHook(() => useDeleteCourseOfferingSchedule())

      result.current.deleteCourseOfferingSchedule(createdScheduleFixture)

      await waitFor(() =>
        expect(
          deleteCourseOfferingScheduleAction,
        ).toHaveBeenCalledExactlyOnceWith(createdScheduleFixture.id),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<string, boolean> = {
        data: true,
      }
      vi.mocked(deleteCourseOfferingScheduleAction).mockResolvedValueOnce(
        expectedData,
      )
      let receivedArgs: CourseOfferingSchedule
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteCourseOfferingSchedule((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteCourseOfferingSchedule(createdScheduleFixture)

      await waitFor(() =>
        expect(receivedArgs).toStrictEqual(createdScheduleFixture),
      )
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<string, boolean> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(deleteCourseOfferingScheduleAction).mockResolvedValueOnce(
        expectedData,
      )
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteCourseOfferingSchedule((_args, data) => {
          receivedData = data
        }),
      )

      result.current.deleteCourseOfferingSchedule(createdScheduleFixture)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingDeletion while mutation is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteCourseOfferingScheduleAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useDeleteCourseOfferingSchedule())

      expect(result.current.pendingDeletion).toStrictEqual([])

      act(() => {
        result.current.deleteCourseOfferingSchedule(createdScheduleFixture)
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([
          createdScheduleFixture,
        ]),
      )

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([]),
      )
    })

    it('should invalidate course-offering-schedules query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useDeleteCourseOfferingSchedule())

      result.current.deleteCourseOfferingSchedule(createdScheduleFixture)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({
          queryKey: ['course-offering-schedules'],
        }),
      )
    })

    it('should not invalidate course-offering-schedules query when failed', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(deleteCourseOfferingScheduleAction).mockResolvedValueOnce({
        error: {
          status: 500,
          ...internalError.error,
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useDeleteCourseOfferingSchedule(() => {
          settled = true
        }),
      )

      result.current.deleteCourseOfferingSchedule(createdScheduleFixture)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })

  describe('useUpdateCourseOfferingSchedule', () => {
    const updateRequest: UpdateCourseOfferingScheduleRequest = {
      courseOfferingId: 'course-offering-1',
      weekNumber: 2,
      date: '2026-12-15',
      startTime: '10:00',
      endTime: '12:00',
      lecturerId: 'lecturer-1',
      roomId: 'room-1',
    }
    const updatedScheduleFixture: CourseOfferingSchedule = {
      ...createdScheduleFixture,
      weekNumber: updateRequest.weekNumber,
      date: updateRequest.date,
      startTime: updateRequest.startTime,
      endTime: updateRequest.endTime,
    }

    it('should call updateCourseOfferingScheduleAction once', async () => {
      const { result } = renderHook(() => useUpdateCourseOfferingSchedule())

      result.current.updateCourseOfferingSchedule('id', updateRequest)

      await waitFor(() =>
        expect(
          updateCourseOfferingScheduleAction,
        ).toHaveBeenCalledExactlyOnceWith('id', updateRequest),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<
        UpdateCourseOfferingScheduleRequest,
        CourseOfferingSchedule
      > = {
        data: updatedScheduleFixture,
      }
      vi.mocked(updateCourseOfferingScheduleAction).mockResolvedValueOnce(
        expectedData,
      )
      const expectedArgs: UpdateCourseOfferingScheduleVariables = {
        id: 'id',
        data: updateRequest,
      }
      let receivedArgs: UpdateCourseOfferingScheduleVariables
      let receivedData: ActionState<
        UpdateCourseOfferingScheduleRequest,
        CourseOfferingSchedule
      >
      const { result } = renderHook(() =>
        useUpdateCourseOfferingSchedule((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateCourseOfferingSchedule(
        expectedArgs.id,
        expectedArgs.data,
      )

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<
        UpdateCourseOfferingScheduleRequest,
        CourseOfferingSchedule
      > = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(updateCourseOfferingScheduleAction).mockResolvedValueOnce(
        expectedData,
      )
      const expectedArgs: UpdateCourseOfferingScheduleVariables = {
        id: 'id',
        data: updateRequest,
      }
      let receivedArgs: UpdateCourseOfferingScheduleVariables
      let receivedData: ActionState<
        UpdateCourseOfferingScheduleRequest,
        CourseOfferingSchedule
      >
      const { result } = renderHook(() =>
        useUpdateCourseOfferingSchedule((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateCourseOfferingSchedule(
        expectedArgs.id,
        expectedArgs.data,
      )

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingUpdate while mutation is pending', async () => {
      let resolve!: (
        v: ActionState<
          UpdateCourseOfferingScheduleRequest,
          CourseOfferingSchedule
        >,
      ) => void
      vi.mocked(updateCourseOfferingScheduleAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useUpdateCourseOfferingSchedule())

      expect(result.current.pendingUpdate).toStrictEqual([])

      act(() => {
        result.current.updateCourseOfferingSchedule('id', updateRequest)
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([
          { id: 'id', data: updateRequest },
        ]),
      )

      await act(async () => {
        resolve({ data: updatedScheduleFixture })
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([]),
      )
    })

    it('should invalidate course-offering-schedules query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useUpdateCourseOfferingSchedule())

      result.current.updateCourseOfferingSchedule('id', updateRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({
          queryKey: ['course-offering-schedules'],
        }),
      )
    })

    it('should not invalidate course-offering-schedules query when failed', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(updateCourseOfferingScheduleAction).mockResolvedValueOnce({
        error: {
          status: 500,
          ...internalError.error,
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useUpdateCourseOfferingSchedule(() => {
          settled = true
        }),
      )

      result.current.updateCourseOfferingSchedule('id', updateRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })
})
