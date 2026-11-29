import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  internalError,
  safeGetResponse,
} from './common.response'
import type { FunctionalTitle } from '../../../src/lib/functional-titles/functional-titles.types'

type FunctionalTitleEndpoint = '/functional-titles'

const functionalTitleResponse: HTTPEndpointResponseMock<
  FunctionalTitleEndpoint,
  FunctionalTitle
> = {
  '/functional-titles': {
    POST: {
      201: {
        status: 201,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: 'Lektor',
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
}

export function getFunctionalTitleResponse(
  endpoint: FunctionalTitleEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(functionalTitleResponse, endpoint, method, status)
}
