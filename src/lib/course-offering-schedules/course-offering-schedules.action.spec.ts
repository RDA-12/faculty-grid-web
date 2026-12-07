import { describe, expect, it, vi } from 'vitest'
import {
  createCourseOfferingScheduleAction,
  deleteCourseOfferingScheduleAction,
  updateCourseOfferingScheduleAction,
} from './course-offering-schedules.action'
import { getCourseOfferingScheduleResponse } from '../../../test/mock/http-response/course-offering-schedule.response'
import httpClient from '../common/http-client/http-client.browser'
import type {
  CreateCourseOfferingScheduleRequest,
  UpdateCourseOfferingScheduleRequest,
} from './course-offering-schedules.schema'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getCourseOfferingScheduleResponse(
        '/course-offering-schedules',
        'POST',
        201,
      )
    }),
    put: vi.fn().mockImplementation(() => {
      return getCourseOfferingScheduleResponse(
        '/course-offering-schedules/id',
        'PUT',
        200,
      )
    }),
    delete: vi.fn().mockImplementation(() => {
      return getCourseOfferingScheduleResponse(
        '/course-offering-schedules/id',
        'DELETE',
        204,
      )
    }),
  },
}))

describe('CourseOfferingSchedulesAction', () => {
  describe('createCourseOfferingScheduleAction', () => {
    const createRequest: CreateCourseOfferingScheduleRequest = {
      courseOfferingId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
      weekNumber: 1,
      date: '2026-12-08',
      startTime: '08:30',
      endTime: '10:00',
      lecturerId: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
      roomId: '01a1f881-5310-76ea-b7b7-56bc21c71aed',
    }

    it('should return errors when validation failed', async () => {
      const result = await createCourseOfferingScheduleAction({
        courseOfferingId: '',
        weekNumber: 0,
        date: '',
        startTime: '',
        endTime: '',
        lecturerId: '',
        roomId: '',
      })

      expect(result).toMatchObject({
        errors: {
          courseOfferingId: 'Wajib diisi',
          weekNumber: 'Minimal 1',
          date: 'Wajib diisi',
          startTime: 'Wajib diisi',
          endTime: 'Wajib diisi',
          lecturerId: 'Wajib diisi',
          roomId: 'Wajib diisi',
        },
      })
    })

    it('should return error when weekNumber is not an integer', async () => {
      const result = await createCourseOfferingScheduleAction({
        ...createRequest,
        weekNumber: 1.5,
      })

      expect(result).toMatchObject({
        errors: {
          weekNumber: 'Harus berupa bilangan bulat',
        },
      })
    })

    it('should return error when date format is invalid', async () => {
      const result = await createCourseOfferingScheduleAction({
        ...createRequest,
        date: '08-12-2026',
      })

      expect(result).toMatchObject({
        errors: {
          date: 'Format tanggal tidak valid',
        },
      })
    })

    it('should return errors when startTime or endTime format is invalid', async () => {
      const result = await createCourseOfferingScheduleAction({
        ...createRequest,
        startTime: '8:30',
        endTime: '24:00',
      })

      expect(result).toMatchObject({
        errors: {
          startTime: 'Format waktu tidak valid',
          endTime: 'Format waktu tidak valid',
        },
      })

      const resultWithSeconds = await createCourseOfferingScheduleAction({
        ...createRequest,
        startTime: '08:30:00',
        endTime: '10:00:00',
      })

      expect(resultWithSeconds).toMatchObject({
        errors: {
          startTime: 'Format waktu tidak valid',
          endTime: 'Format waktu tidak valid',
        },
      })
    })

    it('should return error when endTime is not after startTime', async () => {
      const equalResult = await createCourseOfferingScheduleAction({
        ...createRequest,
        startTime: '08:30',
        endTime: '08:30',
      })

      expect(equalResult).toMatchObject({
        errors: {
          endTime: 'Waktu selesai harus setelah waktu mulai',
        },
      })

      const earlierResult = await createCourseOfferingScheduleAction({
        ...createRequest,
        startTime: '10:00',
        endTime: '08:30',
      })

      expect(earlierResult).toMatchObject({
        errors: {
          endTime: 'Waktu selesai harus setelah waktu mulai',
        },
      })
    })

    it('should return error when /course-offering-schedules returns 401', async () => {
      const response = getCourseOfferingScheduleResponse(
        '/course-offering-schedules',
        'POST',
        401,
      )
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createCourseOfferingScheduleAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 401, ...response.error },
      })
    })

    it('should return error when /course-offering-schedules returns 409', async () => {
      const response = getCourseOfferingScheduleResponse(
        '/course-offering-schedules',
        'POST',
        409,
      )
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createCourseOfferingScheduleAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /course-offering-schedules failed', async () => {
      const response = getCourseOfferingScheduleResponse(
        '/course-offering-schedules',
        'POST',
        500,
      )
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createCourseOfferingScheduleAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return new course offering schedule when /course-offering-schedules success', async () => {
      const result = await createCourseOfferingScheduleAction(createRequest)

      expect(result).toMatchObject({
        data: getCourseOfferingScheduleResponse(
          '/course-offering-schedules',
          'POST',
          201,
        ).data,
      })
    })

    it('should call correct endpoint', async () => {
      await createCourseOfferingScheduleAction(createRequest)

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith(
        '/course-offering-schedules',
        {
          json: {
            courseOfferingId: createRequest.courseOfferingId,
            weekNumber: createRequest.weekNumber,
            date: createRequest.date,
            startTime: createRequest.startTime,
            endTime: createRequest.endTime,
            lecturerId: createRequest.lecturerId,
            roomId: createRequest.roomId,
          },
        },
      )
    })
  })

  describe('deleteCourseOfferingScheduleAction', () => {
    it('should return error when /course-offering-schedules/id returns 401', async () => {
      const response = getCourseOfferingScheduleResponse(
        '/course-offering-schedules/id',
        'DELETE',
        401,
      )
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteCourseOfferingScheduleAction('id')

      expect(result).toMatchObject({
        error: { status: 401, ...response.error },
      })
    })

    it('should return error when /course-offering-schedules/id returns 404', async () => {
      const response = getCourseOfferingScheduleResponse(
        '/course-offering-schedules/id',
        'DELETE',
        404,
      )
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteCourseOfferingScheduleAction('id')

      expect(result).toMatchObject({
        error: { status: 404, ...response.error },
      })
    })

    it('should return error when /course-offering-schedules/id failed', async () => {
      const response = getCourseOfferingScheduleResponse(
        '/course-offering-schedules/id',
        'DELETE',
        500,
      )
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteCourseOfferingScheduleAction('id')

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return success when /course-offering-schedules/id success', async () => {
      const result = await deleteCourseOfferingScheduleAction('id')

      expect(result).toMatchObject({
        data: true,
      })
    })

    it('should call correct endpoint', async () => {
      await deleteCourseOfferingScheduleAction('scheduleId')

      expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(
        '/course-offering-schedules/scheduleId',
        {},
      )
    })
  })

  describe('updateCourseOfferingScheduleAction', () => {
    const updateRequest: UpdateCourseOfferingScheduleRequest = {
      courseOfferingId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
      weekNumber: 2,
      date: '2026-12-15',
      startTime: '10:00',
      endTime: '12:00',
      lecturerId: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
      roomId: '01a1f881-5310-76ea-b7b7-56bc21c71aed',
    }

    it('should return errors when validation failed', async () => {
      const result = await updateCourseOfferingScheduleAction('id', {
        courseOfferingId: '',
        weekNumber: 0,
        date: '',
        startTime: '',
        endTime: '',
        lecturerId: '',
        roomId: '',
      })

      expect(result).toMatchObject({
        errors: {
          courseOfferingId: 'Wajib diisi',
          weekNumber: 'Minimal 1',
          date: 'Wajib diisi',
          startTime: 'Wajib diisi',
          endTime: 'Wajib diisi',
          lecturerId: 'Wajib diisi',
          roomId: 'Wajib diisi',
        },
      })
    })

    it('should return error when weekNumber is not an integer', async () => {
      const result = await updateCourseOfferingScheduleAction('id', {
        ...updateRequest,
        weekNumber: 2.5,
      })

      expect(result).toMatchObject({
        errors: {
          weekNumber: 'Harus berupa bilangan bulat',
        },
      })
    })

    it('should return error when date format is invalid', async () => {
      const result = await updateCourseOfferingScheduleAction('id', {
        ...updateRequest,
        date: '15-12-2026',
      })

      expect(result).toMatchObject({
        errors: {
          date: 'Format tanggal tidak valid',
        },
      })
    })

    it('should return errors when startTime or endTime format is invalid', async () => {
      const result = await updateCourseOfferingScheduleAction('id', {
        ...updateRequest,
        startTime: '10:0',
        endTime: '25:00',
      })

      expect(result).toMatchObject({
        errors: {
          startTime: 'Format waktu tidak valid',
          endTime: 'Format waktu tidak valid',
        },
      })
    })

    it('should return error when endTime is not after startTime', async () => {
      const result = await updateCourseOfferingScheduleAction('id', {
        ...updateRequest,
        startTime: '12:00',
        endTime: '10:00',
      })

      expect(result).toMatchObject({
        errors: {
          endTime: 'Waktu selesai harus setelah waktu mulai',
        },
      })
    })

    it('should return error when /course-offering-schedules/id returns 401', async () => {
      const response = getCourseOfferingScheduleResponse(
        '/course-offering-schedules/id',
        'PUT',
        401,
      )
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateCourseOfferingScheduleAction(
        'id',
        updateRequest,
      )

      expect(result).toMatchObject({
        error: { status: 401, ...response.error },
      })
    })

    it('should return error when /course-offering-schedules/id returns 404', async () => {
      const response = getCourseOfferingScheduleResponse(
        '/course-offering-schedules/id',
        'PUT',
        404,
      )
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateCourseOfferingScheduleAction(
        'id',
        updateRequest,
      )

      expect(result).toMatchObject({
        error: { status: 404, ...response.error },
      })
    })

    it('should return error when /course-offering-schedules/id returns 409', async () => {
      const response = getCourseOfferingScheduleResponse(
        '/course-offering-schedules/id',
        'PUT',
        409,
      )
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateCourseOfferingScheduleAction(
        'id',
        updateRequest,
      )

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /course-offering-schedules/id failed', async () => {
      const response = getCourseOfferingScheduleResponse(
        '/course-offering-schedules/id',
        'PUT',
        500,
      )
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateCourseOfferingScheduleAction(
        'id',
        updateRequest,
      )

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return updated course offering schedule when /course-offering-schedules/id success', async () => {
      const result = await updateCourseOfferingScheduleAction(
        'id',
        updateRequest,
      )

      expect(result).toMatchObject({
        data: getCourseOfferingScheduleResponse(
          '/course-offering-schedules/id',
          'PUT',
          200,
        ).data,
      })
    })

    it('should call correct endpoint', async () => {
      await updateCourseOfferingScheduleAction('scheduleId', updateRequest)

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith(
        '/course-offering-schedules/scheduleId',
        {
          json: {
            courseOfferingId: updateRequest.courseOfferingId,
            weekNumber: updateRequest.weekNumber,
            date: updateRequest.date,
            startTime: updateRequest.startTime,
            endTime: updateRequest.endTime,
            lecturerId: updateRequest.lecturerId,
            roomId: updateRequest.roomId,
          },
        },
      )
    })
  })
})
