import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  internalError,
  notFoundError,
  safeGetResponse,
} from './common.response'
import { TermStatus, type Term } from '../../../src/lib/terms/term.types'

type TermEndpoint = '/terms' | '/terms/id'

const termResponse: HTTPEndpointResponseMock<TermEndpoint, Term> = {
  '/terms': {
    POST: {
      201: {
        status: 201,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930d',
          academicYearId: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: 'Semester Ganjil',
          startDate: '2026-08-01',
          endDate: '2026-12-31',
          status: TermStatus.planned,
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
          title: 'Semester aktif sudah ada',
          detail:
            'Tidak dapat mengaktifkan lebih dari satu semester secara bersamaan',
        },
      },
      500: internalError,
    },
    GET: {
      200: {
        status: 200,
        data: [
          {
            id: '01a2029d-5106-7e9e-9f28-f108b95c930d',
            academicYearId: '01a2029d-5106-7e9e-9f28-f108b95c930c',
            name: 'Semester Ganjil',
            startDate: '2026-08-01',
            endDate: '2026-12-31',
            status: TermStatus.planned,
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
  '/terms/id': {
    GET: {
      200: {
        status: 200,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930d',
          academicYearId: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: 'Semester Ganjil',
          startDate: '2026-08-01',
          endDate: '2026-12-31',
          status: TermStatus.planned,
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
          id: '01a2029d-5106-7e9e-9f28-f108b95c930d',
          academicYearId: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: 'Semester Ganjil',
          startDate: '2026-08-01',
          endDate: '2026-12-31',
          status: TermStatus.active,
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
          title: 'Semester tidak dapat diperbarui',
          detail: 'Hanya semester berstatus direncanakan yang dapat diperbarui',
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
          title: 'Semester tidak dapat dihapus',
          detail: 'Hanya semester berstatus direncanakan yang dapat dihapus',
        },
      },
      500: internalError,
    },
  },
}

export function getTermResponse(
  endpoint: TermEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(termResponse, endpoint, method, status)
}
