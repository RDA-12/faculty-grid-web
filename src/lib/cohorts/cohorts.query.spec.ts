import { beforeEach, describe, expect, it } from 'vitest'
import { getCohortResponse } from '../../../test/mock/http-response/cohort.response'
import { getCohortsQuery } from './cohorts.query'
import type { PaginatedData } from '../common/pagination'
import { CohortStatus, type Cohort } from './cohort.types'
import httpClient from '../../../test/mock/http-client'
import type { PaginatedHTTPResponse } from '../common/http-client/common.http-client'

describe('CohortsQuery', () => {
  describe('getCohortsQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getCohortResponse(
            '/cohorts',
            'GET',
            200,
          ) as PaginatedHTTPResponse<Cohort>,
      )
    })

    it('should return error when /cohorts failed', async () => {
      const response = getCohortResponse('/cohorts', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getCohortsQuery(httpClient)

      expect(result).toMatchObject({
        error: {
          status: 500,
          ...response.error,
        },
      })
    })

    it('should return correct cohorts when /cohorts success', async () => {
      const result = await getCohortsQuery(httpClient)

      const expected = getCohortResponse(
        '/cohorts',
        'GET',
        200,
      ) as PaginatedData<Cohort>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getCohortsQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith('/cohorts', {}, {})
    })

    it('should call correct endpoint with params', async () => {
      const params = {
        search: '2026',
        status: CohortStatus.active,
        entryYear: 2026,
        page: 2,
        pageSize: 25,
      }
      await getCohortsQuery(httpClient, params)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/cohorts',
        {},
        params,
      )
    })
  })
})
