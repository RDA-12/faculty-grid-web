import { beforeEach, describe, expect, it } from 'vitest'
import { getCourseOfferingResponse } from '../../../test/mock/http-response/course-offering.response'
import { getCourseOfferingsQuery } from './course-offerings.query'
import type { PaginatedData } from '../common/pagination'
import type { CourseOffering } from './course-offering.types'
import httpClient from '../../../test/mock/http-client'
import type { PaginatedHTTPResponse } from '../common/http-client/common.http-client'

describe('CourseOfferingQuery', () => {
  describe('getCourseOfferingsQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getCourseOfferingResponse(
            '/course-offerings',
            'GET',
            200,
          ) as PaginatedHTTPResponse<CourseOffering>,
      )
    })

    it('should return error when /course-offerings failed', async () => {
      const response = getCourseOfferingResponse(
        '/course-offerings',
        'GET',
        500,
      )
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getCourseOfferingsQuery(httpClient)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return correct course offerings when /course-offerings success', async () => {
      const result = await getCourseOfferingsQuery(httpClient)

      const expected = getCourseOfferingResponse(
        '/course-offerings',
        'GET',
        200,
      ) as PaginatedData<CourseOffering>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getCourseOfferingsQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/course-offerings',
        {},
        {},
      )
    })

    it('should call correct endpoint with params', async () => {
      await getCourseOfferingsQuery(httpClient, {
        search: 'kelas',
        termId: 'term-1',
        courseId: 'course-1',
      })

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/course-offerings',
        {},
        { search: 'kelas', termId: 'term-1', courseId: 'course-1' },
      )
    })
  })
})
