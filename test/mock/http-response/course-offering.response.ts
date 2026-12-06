import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  internalError,
  notFoundError,
  safeGetResponse,
} from './common.response'
import type { CourseOffering } from '../../../src/lib/course-offerings/course-offering.types'

type CourseOfferingEndpoint = '/course-offerings' | '/course-offerings/id'

const courseOfferingResponse: HTTPEndpointResponseMock<
  CourseOfferingEndpoint,
  CourseOffering
> = {
  '/course-offerings': {
    POST: {
      201: {
        status: 201,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: 'Kelas A',
          termId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
          course: {
            id: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
            name: 'Algoritma dan Pemrograman',
          },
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
            name: 'Kelas A',
            termId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
            course: {
              id: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
              name: 'Algoritma dan Pemrograman',
            },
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
  '/course-offerings/id': {
    PUT: {
      200: {
        status: 200,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: 'Kelas A',
          termId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
          course: {
            id: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
            name: 'Algoritma dan Pemrograman',
          },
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

export function getCourseOfferingResponse(
  endpoint: CourseOfferingEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(courseOfferingResponse, endpoint, method, status)
}
