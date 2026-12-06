import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, waitFor } from '@testing-library/react'
import { useCreateCourseOfferingSchedule } from './course-offering-schedules.hook'
import type { CourseOfferingSchedule } from './course-offering-schedule.types'
import { createCourseOfferingScheduleAction } from './course-offering-schedules.action'
import type { CreateCourseOfferingScheduleRequest } from './course-offering-schedules.schema'
import type { ActionState } from '../common/types'
import { queryClient } from '../common/query-client'
import { internalError } from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'

vi.mock('./course-offering-schedules.action', () => ({
  createCourseOfferingScheduleAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      courseOfferingId: 'course-offering-1',
      weekNumber: 1,
      date: '2026-12-08',
      startTime: '08:30',
      endTime: '10:00',
      lecturerId: 'lecturer-1',
      roomId: 'room-1',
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
        data: {
          id: 'id',
          ...createRequest,
        },
      }
      vi.mocked(createCourseOfferingScheduleAction).mockResolvedValueOnce(
        expectedData,
      )
      let receivedArgs: CreateCourseOfferingScheduleRequest
      let receivedData: ActionState<
        CreateCourseOfferingScheduleRequest,
        CourseOfferingSchedule
      >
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
      let receivedArgs: CreateCourseOfferingScheduleRequest
      let receivedData: ActionState<
        CreateCourseOfferingScheduleRequest,
        CourseOfferingSchedule
      >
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
        resolve({ data: { id: 'id', ...createRequest } })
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
  })
})
