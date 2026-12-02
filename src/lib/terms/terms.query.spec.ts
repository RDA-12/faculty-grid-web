import { beforeEach, describe, expect, it } from 'vitest'
import { getTermResponse } from '../../../test/mock/http-response/term.response'
import { getTermByIdQuery, getTermsQuery } from './terms.query'
import type { PaginatedData } from '../common/pagination'
import { TermStatus, type Term } from './term.types'
import httpClient from '../../../test/mock/http-client'
import type {
  HTTPResponse,
  PaginatedHTTPResponse,
} from '../common/http-client/common.http-client'

describe('TermsQuery', () => {
  describe('getTermsQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getTermResponse('/terms', 'GET', 200) as PaginatedHTTPResponse<Term>,
      )
    })

    it('should return error when /terms failed', async () => {
      const response = getTermResponse('/terms', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getTermsQuery(httpClient)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return correct terms when /terms success', async () => {
      const result = await getTermsQuery(httpClient)

      const expected = getTermResponse(
        '/terms',
        'GET',
        200,
      ) as PaginatedData<Term>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getTermsQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith('/terms', {}, {})
    })

    it('should call correct endpoint with params', async () => {
      await getTermsQuery(httpClient, {
        search: 'Ganjil',
        academicYearId: 'ay-1',
        status: TermStatus.active,
      })

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/terms',
        {},
        {
          search: 'Ganjil',
          academicYearId: 'ay-1',
          status: TermStatus.active,
        },
      )
    })
  })

  describe('getTermByIdQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options) =>
          getTermResponse('/terms/id', 'GET', 200) as HTTPResponse<Term>,
      )
    })

    it('should return error when /terms/id returns 404', async () => {
      const response = getTermResponse('/terms/id', 'GET', 404)
      httpClient.get.mockImplementationOnce(async () => ({
        status: response.status,
        error: response.error,
      }))

      const result = await getTermByIdQuery(httpClient, 'termId')

      expect(result).toMatchObject({
        error: { status: 404, ...response.error },
      })
    })

    it('should return error when /terms/id failed', async () => {
      const response = getTermResponse('/terms/id', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => ({
        status: response.status,
        error: response.error,
      }))

      const result = await getTermByIdQuery(httpClient, 'termId')

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return term when /terms/id succeeds', async () => {
      const result = await getTermByIdQuery(httpClient, 'termId')

      const expected = getTermResponse(
        '/terms/id',
        'GET',
        200,
      ) as HTTPResponse<Term>
      expect(result).toMatchObject({
        data: expected.data,
      })
    })

    it('should call correct endpoint', async () => {
      await getTermByIdQuery(httpClient, 'termId')

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/terms/termId',
        {},
      )
    })
  })
})
