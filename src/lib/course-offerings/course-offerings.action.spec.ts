import { describe, expect, it, vi } from 'vitest'
import {
  createCourseOfferingAction,
  deleteCourseOfferingAction,
} from './course-offerings.action'
import { getCourseOfferingResponse } from '../../../test/mock/http-response/course-offering.response'
import httpClient from '../common/http-client/http-client.browser'
import type { CreateCourseOfferingRequest } from './course-offerings.schema'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getCourseOfferingResponse('/course-offerings', 'POST', 201)
    }),
    delete: vi.fn().mockImplementation(() => {
      return getCourseOfferingResponse('/course-offerings/id', 'DELETE', 204)
    }),
  },
}))

describe('CourseOfferingsAction', () => {
  describe('createCourseOfferingAction', () => {
    const createRequest: CreateCourseOfferingRequest = {
      termId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
      courseId: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
      name: 'Kelas A',
    }

    it('should return errors when validation failed', async () => {
      const result = await createCourseOfferingAction({
        termId: '',
        courseId: '',
        name: '',
      })

      expect(result).toMatchObject({
        errors: {
          termId: 'Wajib diisi',
          courseId: 'Wajib diisi',
          name: 'Wajib diisi',
        },
      })
    })

    it('should return error when /course-offerings failed', async () => {
      const response = getCourseOfferingResponse(
        '/course-offerings',
        'POST',
        500,
      )
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createCourseOfferingAction(createRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return new course offering when /course-offerings success', async () => {
      const result = await createCourseOfferingAction(createRequest)

      expect(result).toMatchObject({
        data: getCourseOfferingResponse('/course-offerings', 'POST', 201).data,
      })
    })

    it('should call correct endpoint', async () => {
      await createCourseOfferingAction(createRequest)

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith(
        '/course-offerings',
        {
          json: {
            termId: createRequest.termId,
            courseId: createRequest.courseId,
            name: createRequest.name,
          },
        },
      )
    })
  })

  describe('deleteCourseOfferingAction', () => {
    it('should return error when /course-offerings/id failed', async () => {
      const response = getCourseOfferingResponse(
        '/course-offerings/id',
        'DELETE',
        500,
      )
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteCourseOfferingAction('id')

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return success when /course-offerings/id success', async () => {
      const result = await deleteCourseOfferingAction('id')

      expect(result).toMatchObject({
        data: true,
      })
    })

    it('should call correct endpoint', async () => {
      await deleteCourseOfferingAction('courseOfferingId')

      expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(
        '/course-offerings/courseOfferingId',
        {},
      )
    })
  })
})
