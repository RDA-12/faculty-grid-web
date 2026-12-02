import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  internalError,
  notFoundError,
  safeGetResponse,
} from './common.response'
import {
  AcademicYearStatus,
  type AcademicYear,
} from '../../../src/lib/academic-years/academic-year.types'

type AcademicYearEndpoint = '/academic-years' | '/academic-years/id'

const academicYearResponse: HTTPEndpointResponseMock<
  AcademicYearEndpoint,
  AcademicYear
> = {
  '/academic-years': {
    POST: {
      201: {
        status: 201,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: '2026/2027',
          startDate: '2026-08-01',
          endDate: '2027-07-31',
          status: AcademicYearStatus.planned,
        },
      },
      401: {
        status: 401,
        error: {
          title: 'Provided credential is invalid',
          detail: 'Email/password/both is invalid. Please check again',
        },
      },
      409: {
        status: 409,
        error: {
          title: 'Tahun akademik aktif sudah ada',
          detail:
            'Tidak dapat mengaktifkan lebih dari satu tahun akademik secara bersamaan',
        },
      },
      500: internalError,
    },
    GET: {
      200: {
        status: 200,
        data: [
          {
            id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
            name: '2026/2027',
            startDate: '2026-08-01',
            endDate: '2027-07-31',
            status: AcademicYearStatus.planned,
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
  '/academic-years/id': {
    GET: {
      200: {
        status: 200,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: '2026/2027',
          startDate: '2026-08-01',
          endDate: '2027-07-31',
          status: AcademicYearStatus.planned,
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
          name: '2026/2027',
          startDate: '2026-08-01',
          endDate: '2027-07-31',
          status: AcademicYearStatus.active,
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
      409: {
        status: 409,
        error: {
          title: 'Tahun akademik aktif sudah ada',
          detail:
            'Tidak dapat mengaktifkan lebih dari satu tahun akademik secara bersamaan',
        },
      },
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
      409: {
        status: 409,
        error: {
          title: 'Tahun akademik tidak dapat dihapus',
          detail:
            'Hanya tahun akademik berstatus direncanakan yang dapat dihapus',
        },
      },
      500: internalError,
    },
  },
}

export function getAcademicYearResponse(
  endpoint: AcademicYearEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(academicYearResponse, endpoint, method, status)
}
