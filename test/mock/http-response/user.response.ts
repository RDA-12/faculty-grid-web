import {
  conflictError,
  HTTPEndpointResponseMock,
  HTTPStatus,
  internalError,
  notFoundError,
  safeGetResponse,
  type HTTPMethod,
} from './common.response'
import { Role, type User } from '../../../src/lib/users/user.types'

type UserEndpoint = '/auth/register' | '/users/me' | '/users' | '/users/id'

const userResponse: HTTPEndpointResponseMock<UserEndpoint, User> = {
  '/auth/register': {
    POST: {
      201: {
        status: 201,
        data: {
          id: '01a1f215-9db9-7ae9-a903-c67911854b7a',
          name: 'Admin Uni',
          email: 'admin@uni.com',
          roles: [
            {
              role: Role.admin,
            },
          ],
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
  '/users/me': {
    GET: {
      200: {
        status: 200,
        data: {
          id: '01a1f215-9db9-7ae9-a903-c67911854b7a',
          name: 'Admin Uni',
          email: 'admin@uni.com',
          roles: [
            {
              role: Role.admin,
            },
          ],
        },
      },
      500: internalError,
    },
    PUT: {
      200: {
        status: 200,
        data: {
          id: '01a1f215-9db9-7ae9-a903-c67911854b7a',
          name: 'Admin Uni Updated',
          email: 'admin.updated@uni.com',
          roles: [
            {
              role: Role.admin,
            },
          ],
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
  '/users': {
    GET: {
      200: {
        status: 200,
        data: [
          {
            id: '01a1f215-9db9-7ae9-a903-c67911854b7a',
            name: 'Admin Uni',
            email: 'admin@uni.com',
            roles: [
              {
                role: Role.admin,
              },
            ],
          },
          {
            id: '01a1f215-9db9-7ae9-a903-c67911854b7b',
            name: 'Admin Fakultas',
            email: 'admin.fakultas@uni.com',
            roles: [
              {
                role: Role.adminFaculty,
                facultyId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
              },
            ],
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
  '/users/id': {
    PUT: {
      200: {
        status: 200,
        data: {
          id: '01a1f215-9db9-7ae9-a903-c67911854b7a',
          name: 'Admin Uni Updated',
          email: 'admin.updated@uni.com',
          roles: [
            {
              role: Role.admin,
            },
          ],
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
  },
}

export function getUserResponse(
  endpoint: UserEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(userResponse, endpoint, method, status)
}
