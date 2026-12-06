import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  conflictError,
  internalError,
  safeGetResponse,
} from './common.response'
import type { CourseOfferingSchedule } from '../../../src/lib/course-offering-schedules/course-offering-schedule.types'

type CourseOfferingScheduleEndpoint = '/course-offering-schedules'

const courseOfferingScheduleResponse: HTTPEndpointResponseMock<
  CourseOfferingScheduleEndpoint,
  CourseOfferingSchedule
> = {
  '/course-offering-schedules': {
    POST: {
      201: {
        status: 201,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          courseOfferingId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
          weekNumber: 1,
          date: '2026-12-08',
          startTime: '08:30',
          endTime: '10:00',
          lecturerId: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
          roomId: '01a1f881-5310-76ea-b7b7-56bc21c71aed',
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
