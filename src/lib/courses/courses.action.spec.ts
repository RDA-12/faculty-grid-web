import { describe, expect, it, vi } from 'vitest'
import {
  createCourseAction,
  deleteCourseAction,
  updateCourseAction,
} from './courses.action'
import { getCourseResponse } from '../../../test/mock/http-response/course.response'
import httpClient from '../common/http-client/http-client.browser'
import type { CreateCourseRequest, UpdateCourseRequest } from './courses.schema'
import { CourseDeliveryType, CourseType } from './course.types'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getCourseResponse('/courses', 'POST', 201)
    }),
    put: vi
      .fn()
      .mockImplementation(() => getCourseResponse('/courses/id', 'PUT', 200)),
    delete: vi
      .fn()
      .mockImplementation(() =>
        getCourseResponse('/courses/id', 'DELETE', 204),
      ),
  },
}))

describe('CourseAction', () => {
  describe('createCourseAction', () => {
    const createRequest: CreateCourseRequest = {
      programId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
      code: 'IF101',
      name: 'Algoritma dan Pemrograman',
      credits: 3,
      semester: 1,
      courseType: CourseType.mandatory,
      deliveryType: CourseDeliveryType.theory,
    }

    it('should return errors when programId validation failed', async () => {
      const result = await createCourseAction({
        ...createRequest,
        programId: '',
      })

      expect(result).toMatchObject({
        errors: {
          programId: 'Wajib diisi',
        },
      })
    })

    it('should return errors when code validation failed', async () => {
      const result = await createCourseAction({
        ...createRequest,
        code: '',
      })

      expect(result).toMatchObject({
        errors: {
          code: 'Wajib diisi',
        },
      })
    })

    it('should return errors when name validation failed', async () => {
      const result = await createCourseAction({
        ...createRequest,
        name: '',
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
        },
      })
    })

    it('should return errors when credits is less than 1', async () => {
      const result = await createCourseAction({
        ...createRequest,
        credits: 0,
      })

      expect(result).toMatchObject({
        errors: {
          credits: 'Minimal 1',
        },
      })
    })

    it('should return errors when credits is not an integer', async () => {
      const result = await createCourseAction({
        ...createRequest,
        credits: 1.5,
      })

      expect(result).toMatchObject({
        errors: {
          credits: 'Harus berupa bilangan bulat',
        },
      })
    })

    it('should return errors when credits is NaN', async () => {
      const result = await createCourseAction({
        ...createRequest,
        credits: Number.NaN,
      })

      expect(result).toMatchObject({
        errors: {
          credits: 'Wajib diisi',
        },
      })
    })

    it('should return errors when semester is less than 1', async () => {
      const result = await createCourseAction({
        ...createRequest,
        semester: 0,
      })

      expect(result).toMatchObject({
        errors: {
          semester: 'Minimal 1',
        },
      })
    })

    it('should return errors when semester is greater than 16', async () => {
      const result = await createCourseAction({
        ...createRequest,
        semester: 17,
      })

      expect(result).toMatchObject({
        errors: {
          semester: 'Maksimal 16',
        },
      })
    })

    it('should return errors when semester is not an integer', async () => {
      const result = await createCourseAction({
        ...createRequest,
        semester: 2.5,
      })

      expect(result).toMatchObject({
        errors: {
          semester: 'Harus berupa bilangan bulat',
        },
      })
    })

    it('should return errors when courseType validation failed', async () => {
      const result = await createCourseAction({
        ...createRequest,
        courseType: '' as unknown as CourseType,
      })

      expect(result).toMatchObject({
        errors: {
          courseType: 'Wajib diisi',
        },
      })
    })

    it('should return errors when deliveryType validation failed', async () => {
      const result = await createCourseAction({
        ...createRequest,
        deliveryType: '' as unknown as CourseDeliveryType,
      })

      expect(result).toMatchObject({
        errors: {
          deliveryType: 'Wajib diisi',
        },
      })
    })

    it('should return error when /courses failed', async () => {
      const response = getCourseResponse('/courses', 'POST', 500)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createCourseAction(createRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return new course when /courses success', async () => {
      const result = await createCourseAction(createRequest)

      expect(result).toMatchObject({
        data: getCourseResponse('/courses', 'POST', 201).data,
      })
    })

    it('should call correct endpoint', async () => {
      await createCourseAction(createRequest)

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/courses', {
        json: createRequest,
      })
    })
  })

  describe('updateCourseAction', () => {
    const updateRequest: UpdateCourseRequest = {
      programId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
      code: 'IF101',
      name: 'Algoritma dan Pemrograman',
      credits: 3,
      semester: 1,
      courseType: CourseType.mandatory,
      deliveryType: CourseDeliveryType.theory,
    }

    it('should return errors when programId validation failed', async () => {
      const result = await updateCourseAction('courseId', {
        ...updateRequest,
        programId: '',
      })

      expect(result).toMatchObject({
        errors: {
          programId: 'Wajib diisi',
        },
      })
    })

    it('should return errors when code validation failed', async () => {
      const result = await updateCourseAction('courseId', {
        ...updateRequest,
        code: '',
      })

      expect(result).toMatchObject({
        errors: {
          code: 'Wajib diisi',
        },
      })
    })

    it('should return errors when name validation failed', async () => {
      const result = await updateCourseAction('courseId', {
        ...updateRequest,
        name: '',
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
        },
      })
    })

    it('should return errors when credits is less than 1', async () => {
      const result = await updateCourseAction('courseId', {
        ...updateRequest,
        credits: 0,
      })

      expect(result).toMatchObject({
        errors: {
          credits: 'Minimal 1',
        },
      })
    })

    it('should return errors when semester is greater than 16', async () => {
      const result = await updateCourseAction('courseId', {
        ...updateRequest,
        semester: 17,
      })

      expect(result).toMatchObject({
        errors: {
          semester: 'Maksimal 16',
        },
      })
    })

    it('should return errors when courseType validation failed', async () => {
      const result = await updateCourseAction('courseId', {
        ...updateRequest,
        courseType: '' as unknown as CourseType,
      })

      expect(result).toMatchObject({
        errors: {
          courseType: 'Wajib diisi',
        },
      })
    })

    it('should return errors when deliveryType validation failed', async () => {
      const result = await updateCourseAction('courseId', {
        ...updateRequest,
        deliveryType: '' as unknown as CourseDeliveryType,
      })

      expect(result).toMatchObject({
        errors: {
          deliveryType: 'Wajib diisi',
        },
      })
    })

    it('should return 404 error when /courses/id is not found', async () => {
      const response = getCourseResponse('/courses/id', 'PUT', 404)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => response)

      const result = await updateCourseAction('courseId', updateRequest)

      expect(result).toMatchObject({
        error: { status: 404, ...response.error },
      })
    })

    it('should return 500 error when /courses/id failed', async () => {
      const response = getCourseResponse('/courses/id', 'PUT', 500)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => response)

      const result = await updateCourseAction('courseId', updateRequest)

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return updated course when /courses/id success', async () => {
      const result = await updateCourseAction('courseId', updateRequest)

      expect(result).toMatchObject({
        data: getCourseResponse('/courses/id', 'PUT', 200).data,
      })
    })

    it('should call correct endpoint with full payload', async () => {
      await updateCourseAction('courseId', updateRequest)

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith(
        '/courses/courseId',
        {
          json: updateRequest,
        },
      )
    })
  })

  describe('deleteCourseAction', () => {
    it('should return error when /courses/id failed', async () => {
      const response = getCourseResponse('/courses/id', 'DELETE', 500)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteCourseAction('id')

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return success when /courses/id success', async () => {
      const result = await deleteCourseAction('id')

      expect(result).toMatchObject({
        data: true,
      })
    })

    it('should call correct endpoint', async () => {
      await deleteCourseAction('courseId')

      expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(
        '/courses/courseId',
        {},
      )
    })
  })
})
