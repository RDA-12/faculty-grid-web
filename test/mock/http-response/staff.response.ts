import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  conflictError,
  internalError,
  notFoundError,
  safeGetResponse,
} from './common.response'
import type { Staff } from '../../../src/lib/staff/staff.types'
import { AcademicDegree, EmploymentStatus } from '../../../src/lib/utils'

type StaffEndpoint = '/staff' | '/staff/id'

const staffResponse: HTTPEndpointResponseMock<StaffEndpoint, Staff> = {
  '/staff': {
    GET: {
      200: {
        status: 200,
        data: [
          {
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
          {
            id: '01a2029d-5106-7e9e-9f28-f108b95c930d',
            name: 'Ahmad Fauzi',
            displayName: 'Ahmad Fauzi, M.T.',
            facultyId: 'faculty-1',
            programId: null,
            employmentStatus: EmploymentStatus.military,
            rankId: '01a1f881-5310-76ea-b7b7-56bc21c71aec',
            functionalTitleId: 'ft-1',
            academicDegree: AcademicDegree.master,
          },
          {
            id: '01a2029d-5106-7e9e-9f28-f108b95c930e',
            name: 'Dewi Lestari',
            displayName: 'Dr. Dewi Lestari, M.Kom.',
            facultyId: null,
            programId: 'program-1',
            employmentStatus: EmploymentStatus.contract,
            rankId: null,
            functionalTitleId: null,
            academicDegree: AcademicDegree.doctorate,
          },
        ],
        pagination: {
          total: 3,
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
  '/staff/id': {
    PUT: {
      200: {
        status: 200,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: 'Siti Rahayu Revisi',
          displayName: 'Siti Rahayu, M.Kom.',
          facultyId: 'faculty-1',
          programId: null,
          employmentStatus: EmploymentStatus.asn,
          rankId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
          functionalTitleId: 'ft-1',
          academicDegree: AcademicDegree.master,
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

export function getStaffResponse(
  endpoint: StaffEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(staffResponse, endpoint, method, status)
}
