import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  conflictError,
  internalError,
  notFoundError,
  safeGetResponse,
} from './common.response'
import type { CourseOfferingSchedule } from '../../../src/lib/course-offering-schedules/course-offering-schedule.types'

type CourseOfferingScheduleEndpoint =
  '/course-offering-schedules' | '/course-offering-schedules/id'

const courseOfferingScheduleResponse: HTTPEndpointResponseMock<
  CourseOfferingScheduleEndpoint,
  CourseOfferingSchedule
> = {
  '/course-offering-schedules': {
    GET: {
      200: {
        status: 200,
        data: [
          {
            id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
            courseOffering: {
              id: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
              name: 'Kelas A',
              courseId: '01a1f881-5310-76ea-b7b7-56bc21c71aea',
              courseName: 'Algoritma dan Pemrograman',
            },
            weekNumber: 1,
            date: '2026-12-08',
            startTime: '08:30',
            endTime: '10:00',
            lecturer: {
              id: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
              displayName: 'Dr. Budi Santoso, M.T.',
            },
            room: {
              id: '01a1f881-5310-76ea-b7b7-56bc21c71aed',
              name: 'Ruang 101',
            },
          },
          {
            id: '01a2029d-5106-7e9e-9f28-f108b95c930d',
            courseOffering: {
              id: '01a1f881-5310-76ea-b7b7-56bc21c71aee',
              name: 'Kelas B',
              courseId: '01a1f881-5310-76ea-b7b7-56bc21c71aef',
              courseName: 'Struktur Data',
            },
            weekNumber: 2,
            date: '2026-12-15',
            startTime: '10:00',
            endTime: '12:00',
            lecturer: {
              id: '01a1f881-5310-76ea-b7b7-56bc21c71af0',
              displayName: 'Dr. Siti Aminah, M.Kom.',
            },
            room: null,
          },
        ],
        pagination: {
          total: 2,
          page: 1,
          pageSize: 10,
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
    POST: {
      201: {
        status: 201,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          courseOffering: {
            id: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
            name: 'Kelas A',
            courseId: '01a1f881-5310-76ea-b7b7-56bc21c71aea',
            courseName: 'Algoritma dan Pemrograman',
          },
          weekNumber: 1,
          date: '2026-12-08',
          startTime: '08:30',
          endTime: '10:00',
          lecturer: {
            id: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
            displayName: 'Dr. Budi Santoso, M.T.',
          },
          room: {
            id: '01a1f881-5310-76ea-b7b7-56bc21c71aed',
            name: 'Ruang 101',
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
      409: conflictError,
      500: internalError,
    },
  },
  '/course-offering-schedules/id': {
    PUT: {
      200: {
        status: 200,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          courseOffering: {
            id: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
            name: 'Kelas A',
            courseId: '01a1f881-5310-76ea-b7b7-56bc21c71aea',
            courseName: 'Algoritma dan Pemrograman',
          },
          weekNumber: 2,
          date: '2026-12-15',
          startTime: '10:00',
          endTime: '12:00',
          lecturer: {
            id: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
            displayName: 'Dr. Budi Santoso, M.T.',
          },
          room: {
            id: '01a1f881-5310-76ea-b7b7-56bc21c71aed',
            name: 'Ruang 101',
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
      409: conflictError,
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
      404: notFoundError,
      500: internalError,
    },
  },
}

export function getCourseOfferingScheduleResponse(
  endpoint: CourseOfferingScheduleEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(
    courseOfferingScheduleResponse,
    endpoint,
    method,
    status,
  )
}
