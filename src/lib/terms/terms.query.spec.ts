import { beforeEach, describe, expect, it } from 'vitest'
import { getTermResponse } from '../../../test/mock/http-response/term.response'
import { getTermsQuery } from './terms.query'
import type { PaginatedData } from '../common/pagination'
import { TermStatus, type Term } from './term.types'
import httpClient from '../../../test/mock/http-client'
import type { PaginatedHTTPResponse } from '../common/http-client/common.http-client'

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
})
