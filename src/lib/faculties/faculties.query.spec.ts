import { beforeEach, describe, expect, it } from 'vitest'
import { getFacultyResponse } from '../../../test/mock/http-response/faculty.response'
import { getFacultiesQuery, getFacultyByIdQuery } from './faculties.query'
import type { PaginatedData } from '../common/pagination'
import type { Faculty } from './faculty.types'
import httpClient from '../../../test/mock/http-client'
import type {
  HTTPResponse,
  PaginatedHTTPResponse,
} from '../common/http-client/common.http-client'

describe('FacultiesQuery', () => {
  describe('getFacultiesQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getFacultyResponse(
            '/faculties',
            'GET',
            200,
          ) as PaginatedHTTPResponse<Faculty>,
      )
    })

    it('should return error when /faculties failed', async () => {
      const response = getFacultyResponse('/faculties', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getFacultiesQuery(httpClient)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return correct faculties when /faculties success', async () => {
      const result = await getFacultiesQuery(httpClient)

      const expected = getFacultyResponse(
        '/faculties',
        'GET',
        200,
      ) as PaginatedData<Faculty>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getFacultiesQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/faculties',
        {},
        {},
      )
    })

    it('should call correct endpoint with params', async () => {
      await getFacultiesQuery(httpClient, { search: 'lol' })

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/faculties',
        {},
        { search: 'lol' },
      )
    })
  })

  describe('getFacultyByIdQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options) =>
          getFacultyResponse(
            '/faculties/id',
            'GET',
            200,
          ) as HTTPResponse<Faculty>,
      )
    })

    it('should return error when /faculties/id returns 404', async () => {
      const response = getFacultyResponse('/faculties/id', 'GET', 404)
      httpClient.get.mockImplementationOnce(async () => ({
        status: response.status,
        error: response.error,
      }))

      const result = await getFacultyByIdQuery(httpClient, 'id')

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return error when /faculties/id failed', async () => {
      const response = getFacultyResponse('/faculties/id', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => ({
        status: response.status,
        error: response.error,
      }))

      const result = await getFacultyByIdQuery(httpClient, 'id')

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return faculty when /faculties/id success', async () => {
      const result = await getFacultyByIdQuery(httpClient, 'id')

      const expected = getFacultyResponse('/faculties/id', 'GET', 200)
      expect(result).toMatchObject({
        data: expected.data,
      })
    })

    it('should call correct endpoint', async () => {
      await getFacultyByIdQuery(httpClient, 'facultyId')

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/faculties/facultyId',
        {},
      )
    })
  })
})
