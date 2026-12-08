import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  conflictError,
  internalError,
  safeGetResponse,
} from './common.response'
import {
  CohortStatus,
  type Cohort,
} from '../../../src/lib/cohorts/cohort.types'

type CohortEndpoint = '/cohorts'

const cohortResponse: HTTPEndpointResponseMock<CohortEndpoint, Cohort> = {
  '/cohorts': {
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
}

export function getCohortResponse(
  endpoint: CohortEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(cohortResponse, endpoint, method, status)
}
