import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  conflictError,
  internalError,
  safeGetResponse,
} from './common.response'
import type { Staff } from '../../../src/lib/staff/staff.types'
import { AcademicDegree, EmploymentStatus } from '../../../src/lib/utils'

type StaffEndpoint = '/staff'

const staffResponse: HTTPEndpointResponseMock<StaffEndpoint, Staff> = {
  '/staff': {
    POST: {
      201: {
        status: 201,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: 'Siti Rahayu',
          displayName: 'Siti Rahayu, S.Kom.',
          facultyId: null,
          programId: null,
          employmentStatus: EmploymentStatus.asn,
          rankId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
          functionalTitleId: null,
          academicDegree: AcademicDegree.bachelor,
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

export function getStaffResponse(
  endpoint: StaffEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(staffResponse, endpoint, method, status)
}
