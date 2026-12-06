import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, waitFor } from '@testing-library/react'
import {
  useCreateCourseOfferingSchedule,
  type CreateCourseOfferingScheduleResult,
  type CreateCourseOfferingScheduleVariables,
} from './course-offering-schedules.hook'
import type { CourseOfferingSchedule } from './course-offering-schedule.types'
import { createCourseOfferingScheduleAction } from './course-offering-schedules.action'
import type { CreateCourseOfferingScheduleRequest } from './course-offering-schedules.schema'
import { createCourseOfferingAction } from '../course-offerings/course-offerings.action'
import type { CourseOffering } from '../course-offerings/course-offering.types'
import type { CreateCourseOfferingRequest } from '../course-offerings/course-offerings.schema'
import type { ActionState } from '../common/types'
import { queryClient } from '../common/query-client'
import { internalError } from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'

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

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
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
})
