import { beforeEach, describe, expect, it } from 'vitest'
import { getCourseResponse } from '../../../test/mock/http-response/course.response'
import { getCourseByIdQuery, getCoursesQuery } from './courses.query'
import type { PaginatedData } from '../common/pagination'
import { CourseDeliveryType, CourseType, type Course } from './course.types'
import httpClient from '../../../test/mock/http-client'
import type {
  HTTPResponse,
  PaginatedHTTPResponse,
} from '../common/http-client/common.http-client'

describe('CourseQuery', () => {
  describe('getCoursesQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getCourseResponse(
            '/courses',
            'GET',
            200,
          ) as PaginatedHTTPResponse<Course>,
      )
    })

    it('should return error when /courses failed', async () => {
      const response = getCourseResponse('/courses', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getCoursesQuery(httpClient)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return correct courses when /courses success', async () => {
      const result = await getCoursesQuery(httpClient)

      const expected = getCourseResponse(
        '/courses',
        'GET',
        200,
      ) as PaginatedData<Course>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getCoursesQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith('/courses', {}, {})
    })

    it('should call correct endpoint with filter params', async () => {
      const params = {
        search: 'algoritma',
        programId: 'program-1',
        semester: 1,
        courseType: CourseType.mandatory,
        deliveryType: CourseDeliveryType.theory,
      }
      await getCoursesQuery(httpClient, params)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/courses',
        {},
        params,
      )
    })
  })

  describe('getCourseByIdQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options) =>
          getCourseResponse('/courses/id', 'GET', 200) as HTTPResponse<Course>,
      )
    })

    it('should return error when /courses/id returns 404', async () => {
      const response = getCourseResponse('/courses/id', 'GET', 404)
      httpClient.get.mockImplementationOnce(async () => ({
        status: response.status,
        error: response.error,
      }))

      const result = await getCourseByIdQuery(httpClient, 'courseId')

      expect(result).toMatchObject({
        error: { status: 404, ...response.error },
      })
    })

    it('should return error when /courses/id failed', async () => {
      const response = getCourseResponse('/courses/id', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => ({
        status: response.status,
        error: response.error,
      }))

      const result = await getCourseByIdQuery(httpClient, 'courseId')

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return course when /courses/id succeeds', async () => {
      const result = await getCourseByIdQuery(httpClient, 'courseId')

      const expected = getCourseResponse(
        '/courses/id',
        'GET',
        200,
      ) as HTTPResponse<Course>
      expect(result).toMatchObject({
        data: expected.data,
      })
    })

    it('should call correct endpoint', async () => {
      await getCourseByIdQuery(httpClient, 'courseId')

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/courses/courseId',
        {},
      )
    })
  })
})
