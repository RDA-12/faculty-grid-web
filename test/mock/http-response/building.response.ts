import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  internalError,
  notFoundError,
  safeGetResponse,
} from './common.response'

type Building = {
  id: string
  name: string
}

type BuildingEndpoint = '/buildings' | '/buildings/id'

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
    GET: {
      200: {
        status: 200,
        data: [
          {
            id: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
            name: 'Gedung A',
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
  '/buildings/id': {
    GET: {
      200: {
        status: 200,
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
      404: notFoundError,
      500: internalError,
    },
    PUT: {
      200: {
        status: 200,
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

export function getBuildingResponse(
  endpoint: BuildingEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(buildingResponse, endpoint, method, status)
}
