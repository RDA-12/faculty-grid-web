import { beforeEach, describe, expect, it } from 'vitest'
import { getBuildingResponse } from '../../../test/mock/http-response/building.response'
import { getBuildingsQuery } from './buildings.query'
import type { PaginatedData } from '../common/pagination'
import type { Building } from './building.types'
import httpClient from '../../../test/mock/http-client'
import type { PaginatedHTTPResponse } from '../common/http-client/common.http-client'

describe('BuildingQuery', () => {
  describe('getBuildingsQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getBuildingResponse(
            '/buildings',
            'GET',
            200,
          ) as PaginatedHTTPResponse<Building>,
      )
    })

    it('should return error when /buildings failed', async () => {
      const response = getBuildingResponse('/buildings', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getBuildingsQuery(httpClient)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return correct buildings when /buildings success', async () => {
      const result = await getBuildingsQuery(httpClient)

      const expected = getBuildingResponse(
        '/buildings',
        'GET',
        200,
      ) as PaginatedData<Building>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getBuildingsQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/buildings',
        {},
        {},
      )
    })

    it('should call correct endpoint with params', async () => {
      await getBuildingsQuery(httpClient, {
        search: 'gedung',
      })

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/buildings',
        {},
        { search: 'gedung' },
      )
    })
  })
})
