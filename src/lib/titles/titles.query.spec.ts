import { beforeEach, describe, expect, it } from 'vitest'
import { getTitleResponse } from '../../../test/mock/http-response/title.response'
import { getTitlesQuery } from './titles.query'
import type { PaginatedData } from '../common/pagination'
import { TitleScope, type Title } from './titles.types'
import httpClient from '../../../test/mock/http-client'
import type { PaginatedHTTPResponse } from '../common/http-client/common.http-client'

describe('TitleQuery', () => {
  describe('getTitlesQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getTitleResponse(
            '/titles',
            'GET',
            200,
          ) as PaginatedHTTPResponse<Title>,
      )
    })

    it('should return error when /titles failed', async () => {
      const response = getTitleResponse('/titles', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getTitlesQuery(httpClient)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return correct titles when /titles success', async () => {
      const result = await getTitlesQuery(httpClient)

      const expected = getTitleResponse(
        '/titles',
        'GET',
        200,
      ) as PaginatedData<Title>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getTitlesQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith('/titles', {}, {})
    })

    it('should call correct endpoint with params', async () => {
      await getTitlesQuery(httpClient, {
        search: 'dekan',
        scope: TitleScope.faculty,
      })

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/titles',
        {},
        { search: 'dekan', scope: TitleScope.faculty },
      )
    })
  })
})
