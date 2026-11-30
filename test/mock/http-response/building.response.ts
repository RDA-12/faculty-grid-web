import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  internalError,
  safeGetResponse,
} from './common.response'

type Building = {
  id: string
  name: string
}

type BuildingEndpoint = '/buildings'

const buildingResponse: HTTPEndpointResponseMock<BuildingEndpoint, Building> = {
  '/buildings': {
    POST: {
      200: {
        status: 201,
        data: {
          id: '01a2029d-5106-7e9e-9f28-f108b95c930c',
          name: 'Gedung A',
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

export function getBuildingResponse(
  endpoint: BuildingEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(buildingResponse, endpoint, method, status)
}
