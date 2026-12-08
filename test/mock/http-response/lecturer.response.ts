import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  internalError,
  notFoundError,
  safeGetResponse,
} from './common.response'
import {
  LecturerType,
  type Lecturer,
} from '../../../src/lib/lecturers/lecturer.types'
import { AcademicDegree, EmploymentStatus } from '../../../src/lib/utils'

type LecturerEndpoint = '/lecturers' | '/lecturers/id'

const lecturerResponse: HTTPEndpointResponseMock<LecturerEndpoint, Lecturer> = {
  '/lecturers': {
    POST: {
      201: {
        status: 201,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: 'Budi Santoso',
          displayName: 'Dr. Budi Santoso, M.T.',
          type: LecturerType.internal,
          programId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
          employmentStatus: EmploymentStatus.asn,
          rankId: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
          functionalTitleId: '01a1f881-5310-76ea-b7b7-56bc21c71aed',
          academicDegree: AcademicDegree.doctorate,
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
            name: 'Budi Santoso',
            displayName: 'Dr. Budi Santoso, M.T.',
            type: LecturerType.internal,
            programId: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
            employmentStatus: EmploymentStatus.asn,
            rankId: '01a1f881-5310-76ea-b7b7-56bc21c71aed',
            functionalTitleId: '01a1f881-5310-76ea-b7b7-56bc21c71aee',
            academicDegree: AcademicDegree.doctorate,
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
  '/lecturers/id': {
    PUT: {
      200: {
        status: 200,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: 'Budi Santoso',
          displayName: 'Dr. Budi Santoso, M.T.',
          type: LecturerType.internal,
          programId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
          employmentStatus: EmploymentStatus.asn,
          rankId: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
          functionalTitleId: '01a1f881-5310-76ea-b7b7-56bc21c71aed',
          academicDegree: AcademicDegree.doctorate,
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

export function getLecturerResponse(
  endpoint: LecturerEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(lecturerResponse, endpoint, method, status)
}
