import { beforeEach, describe, expect, it } from 'vitest'
import { getUserResponse } from '../../../test/mock/http-response/user.response'
import { getCurrentUserQuery, getUsersQuery } from './users.query'
import type { PaginatedData } from '../common/pagination'
import { Role, type User } from './user.types'
import httpClient from '../../../test/mock/http-client'
import type {
  HTTPResponse,
  PaginatedHTTPResponse,
} from '../common/http-client/common.http-client'

describe('UserQuery', () => {
  describe('getUsersQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getUserResponse('/users', 'GET', 200) as PaginatedHTTPResponse<User>,
      )
    })

    it('should return error when /users failed', async () => {
      const response = getUserResponse('/users', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getUsersQuery(httpClient)

      expect(result).toMatchObject({
        error: {
          status: response.status,
          ...response.error,
        },
      })
    })

    it('should return correct users when /users success', async () => {
      const result = await getUsersQuery(httpClient)

      const expected = getUserResponse(
        '/users',
        'GET',
        200,
      ) as PaginatedData<User>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getUsersQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith('/users', {}, {})
    })

    it('should call correct endpoint with filter params', async () => {
      const params = {
        search: 'admin',
        role: Role.adminFaculty,
        facultyId: 'faculty-1',
        programId: 'program-1',
      }
      await getUsersQuery(httpClient, params)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/users',
        {},
        params,
      )
    })
  })

  describe('getCurrentUserQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options) =>
          getUserResponse('/users/me', 'GET', 200) as HTTPResponse<User>,
      )
    })

    it('should return error when /users/me failed', async () => {
      const response = getUserResponse('/users/me', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getCurrentUserQuery(httpClient)

      expect(result).toMatchObject({
        error: {
          status: response.status,
          ...response.error,
        },
      })
    })

    it('should return current user when /users/me success', async () => {
      const result = await getCurrentUserQuery(httpClient)

      const expected = getUserResponse(
        '/users/me',
        'GET',
        200,
      ) as HTTPResponse<User>
      expect(result).toMatchObject({
        data: expected.data,
      })
    })

    it('should call correct endpoint', async () => {
      await getCurrentUserQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith('/users/me', {})
    })
  })
})
