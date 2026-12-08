import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  internalError,
  notFoundError,
  safeGetResponse,
} from './common.response'
import {
  CourseDeliveryType,
  CourseType,
  type Course,
} from '../../../src/lib/courses/course.types'

type CourseEndpoint = '/courses' | '/courses/id'

const courseResponse: HTTPEndpointResponseMock<CourseEndpoint, Course> = {
  '/courses': {
    POST: {
      201: {
        status: 201,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          code: 'IF101',
          name: 'Algoritma dan Pemrograman',
          credits: 3,
          semester: 1,
          courseType: CourseType.mandatory,
          deliveryType: CourseDeliveryType.theory,
          programId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
        },
      },
      401: {
        status: 401,
        error: {
          title: 'Provided credential is invalid',
          detail: 'Email/password/both is invalid. Please check again',
        },
      },
      500: internalError,
    },
    GET: {
      200: {
        status: 200,
        data: [
          {
            id: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
            code: 'IF101',
            name: 'Algoritma dan Pemrograman',
            credits: 3,
            semester: 1,
            courseType: CourseType.mandatory,
            deliveryType: CourseDeliveryType.theory,
            programId: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
          },
        ],
        pagination: {
          page: 1,
          pageSize: 5,
          total: 5,
        },
      },
      401: {
        status: 401,
        error: {
          title: 'Provided credential is invalid',
          detail: 'Email/password/both is invalid. Please check again',
        },
      },
      500: internalError,
    },
  },
  '/courses/id': {
    GET: {
      200: {
        status: 200,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          code: 'IF101',
          name: 'Algoritma dan Pemrograman',
          credits: 3,
          semester: 1,
          courseType: CourseType.mandatory,
          deliveryType: CourseDeliveryType.theory,
          programId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
        },
      },
      401: {
        status: 401,
        error: {
          title: 'Provided credential is invalid',
          detail: 'Email/password/both is invalid. Please check again',
        },
      },
      404: notFoundError,
      500: internalError,
    },
    PUT: {
      200: {
        status: 200,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          code: 'IF101',
          name: 'Algoritma dan Pemrograman',
          credits: 3,
          semester: 1,
          courseType: CourseType.mandatory,
          deliveryType: CourseDeliveryType.theory,
          programId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
        },
      },
      401: {
        status: 401,
        error: {
          title: 'Provided credential is invalid',
          detail: 'Email/password/both is invalid. Please check again',
        },
      },
      404: notFoundError,
      500: internalError,
    },
    DELETE: {
      204: {
        status: 204,
        data: undefined,
      },
      401: {
        status: 401,
        error: {
          title: 'Provided credential is invalid',
          detail: 'Email/password/both is invalid. Please check again',
        },
      },
      500: internalError,
    },
  },
}

export function getCourseResponse(
  endpoint: CourseEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(courseResponse, endpoint, method, status)
}
