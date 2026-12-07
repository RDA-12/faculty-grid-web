import { beforeEach, describe, expect, it } from 'vitest'
import { getCourseOfferingScheduleResponse } from '../../../test/mock/http-response/course-offering-schedule.response'
import { getCourseOfferingSchedulesQuery } from './course-offering-schedules.query'
import type { PaginatedData } from '../common/pagination'
import type { CourseOfferingSchedule } from './course-offering-schedule.types'
import httpClient from '../../../test/mock/http-client'
import type { PaginatedHTTPResponse } from '../common/http-client/common.http-client'

describe('CourseOfferingSchedulesQuery', () => {
  describe('getCourseOfferingSchedulesQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getCourseOfferingScheduleResponse(
            '/course-offering-schedules',
            'GET',
            200,
          ) as PaginatedHTTPResponse<CourseOfferingSchedule>,
      )
    })

    it('should return error when /course-offering-schedules failed', async () => {
      const response = getCourseOfferingScheduleResponse(
        '/course-offering-schedules',
        'GET',
        500,
      )
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getCourseOfferingSchedulesQuery(httpClient)

      expect(result).toMatchObject({
        error: {
          status: 500,
          ...response.error,
        },
      })
    })

    it('should return correct schedules when /course-offering-schedules success', async () => {
      const result = await getCourseOfferingSchedulesQuery(httpClient)

      const expected = getCourseOfferingScheduleResponse(
        '/course-offering-schedules',
        'GET',
        200,
      ) as PaginatedData<CourseOfferingSchedule>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getCourseOfferingSchedulesQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/course-offering-schedules',
        {},
        {},
      )
    })

    it('should call correct endpoint with params', async () => {
      const params = {
        search: 'algoritma',
        courseOfferingId: 'offering-1',
        lecturerId: 'lecturer-1',
        roomId: 'room-1',
        termId: 'term-1',
        dateFrom: '2026-12-01',
        dateTo: '2026-12-31',
        page: 2,
        pageSize: 25,
      }
      await getCourseOfferingSchedulesQuery(httpClient, params)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/course-offering-schedules',
        {},
        params,
      )
    })
  })
})
