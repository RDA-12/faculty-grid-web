import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  conflictError,
  internalError,
  notFoundError,
  safeGetResponse,
} from './common.response'
import {
  CohortStatus,
  type Cohort,
} from '../../../src/lib/cohorts/cohort.types'

type CohortEndpoint = '/cohorts' | '/cohorts/id'

const cohortResponse: HTTPEndpointResponseMock<CohortEndpoint, Cohort> = {
  '/cohorts': {
    GET: {
      200: {
        status: 200,
        data: [
          {
            id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
            name: 'Angkatan 2026',
            entryYear: 2026,
            status: CohortStatus.active,
          },
          {
            id: '01a2029d-5106-7e9e-9f28-f108b95c930d',
            name: 'Angkatan 2022',
            entryYear: 2022,
            status: CohortStatus.graduated,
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
          name: 'Angkatan 2026',
          entryYear: 2026,
          status: CohortStatus.active,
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
  '/cohorts/id': {
    PUT: {
      200: {
        status: 200,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: 'Angkatan 2026 Revisi',
          entryYear: 2026,
          status: CohortStatus.graduated,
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

export function getCohortResponse(
  endpoint: CohortEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(cohortResponse, endpoint, method, status)
}
