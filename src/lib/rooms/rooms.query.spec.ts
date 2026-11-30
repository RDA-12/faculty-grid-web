import { beforeEach, describe, expect, it } from 'vitest'
import { getRoomResponse } from '../../../test/mock/http-response/room.response'
import { getRoomsQuery } from './rooms.query'
import type { PaginatedData } from '../common/pagination'
import { RoomType, type Room } from './room.types'
import httpClient from '../../../test/mock/http-client'
import type { PaginatedHTTPResponse } from '../common/http-client/common.http-client'

describe('RoomQuery', () => {
  describe('getRoomsQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getRoomResponse('/rooms', 'GET', 200) as PaginatedHTTPResponse<Room>,
      )
    })

    it('should return error when /rooms failed', async () => {
      const response = getRoomResponse('/rooms', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getRoomsQuery(httpClient)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return correct rooms when /rooms success', async () => {
      const result = await getRoomsQuery(httpClient)

      const expected = getRoomResponse(
        '/rooms',
        'GET',
        200,
      ) as PaginatedData<Room>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getRoomsQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith('/rooms', {}, {})
    })

    it('should call correct endpoint with params', async () => {
      await getRoomsQuery(httpClient, {
        search: 'ruang',
        buildingId: 'building-1',
        type: RoomType.lab,
      })

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/rooms',
        {},
        { search: 'ruang', buildingId: 'building-1', type: RoomType.lab },
      )
    })
  })
})
