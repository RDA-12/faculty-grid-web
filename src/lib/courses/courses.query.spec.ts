import { beforeEach, describe, expect, it } from 'vitest'
import { getCourseResponse } from '../../../test/mock/http-response/course.response'
import { getCoursesQuery } from './courses.query'
import type { PaginatedData } from '../common/pagination'
import { CourseType, type Course } from './course.types'
import httpClient from '../../../test/mock/http-client'
import type { PaginatedHTTPResponse } from '../common/http-client/common.http-client'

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
      }
      await getCoursesQuery(httpClient, params)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/courses',
        {},
        params,
      )
    })
  })
})
