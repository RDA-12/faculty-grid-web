import { describe, expect, it, vi } from 'vitest'
import {
  createRoomAction,
  deleteRoomAction,
  updateRoomAction,
} from './rooms.action'
import { getRoomResponse } from '../../../test/mock/http-response/room.response'
import httpClient from '../common/http-client/http-client.browser'
import type { CreateRoomRequest, UpdateRoomRequest } from './rooms.schema'
import { RoomType } from './room.types'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getRoomResponse('/rooms', 'POST', 201)
    }),
    put: vi.fn().mockImplementation(() => {
      return getRoomResponse('/rooms/id', 'PUT', 200)
    }),
    delete: vi
      .fn()
      .mockImplementation(() => getRoomResponse('/rooms/id', 'DELETE', 204)),
  },
}))

describe('RoomsAction', () => {
  describe('createRoomAction', () => {
    const createRequest: CreateRoomRequest = {
      buildingId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
      name: 'Ruang 101',
      type: RoomType.classroom,
    }

    it('should return errors when validation failed', async () => {
      const result = await createRoomAction({
        buildingId: '',
        name: '',
        type: 'invalid' as RoomType,
      })

      expect(result).toMatchObject({
        errors: {
          buildingId: 'Wajib diisi',
          name: 'Wajib diisi',
          type: 'Wajib diisi',
        },
      })
    })

    it('should return error when /rooms failed', async () => {
      const response = getRoomResponse('/rooms', 'POST', 500)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createRoomAction(createRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return new room when /rooms success', async () => {
      const result = await createRoomAction(createRequest)

      expect(result).toMatchObject({
        data: getRoomResponse('/rooms', 'POST', 201).data,
      })
    })

    it('should call correct endpoint', async () => {
      await createRoomAction(createRequest)

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/rooms', {
        json: {
          buildingId: createRequest.buildingId,
          name: createRequest.name,
          type: createRequest.type,
        },
      })
    })
  })

  describe('deleteRoomAction', () => {
    it('should return error when /rooms/id failed', async () => {
      const response = getRoomResponse('/rooms/id', 'DELETE', 500)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteRoomAction('id')

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return success when /rooms/id success', async () => {
      const result = await deleteRoomAction('id')

      expect(result).toMatchObject({
        data: true,
      })
    })

    it('should call correct endpoint', async () => {
      await deleteRoomAction('roomId')

      expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(
        '/rooms/roomId',
        {},
      )
    })
  })

  describe('updateRoomAction', () => {
    const updateRequest: UpdateRoomRequest = {
      buildingId: '01a1f881-5310-76ea-b7b7-56bc21c71aeb',
      name: 'Ruang 101',
      type: RoomType.classroom,
    }

    it('should return errors when validation failed', async () => {
      const result = await updateRoomAction('id', {
        buildingId: '',
        name: '',
        type: 'invalid' as RoomType,
      })

      expect(result).toMatchObject({
        errors: {
          buildingId: 'Wajib diisi',
          name: 'Wajib diisi',
          type: 'Wajib diisi',
        },
      })
    })

    it('should return error when /rooms/id returns 404', async () => {
      const response = getRoomResponse('/rooms/id', 'PUT', 404)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateRoomAction('id', updateRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return error when /rooms/id failed', async () => {
      const response = getRoomResponse('/rooms/id', 'PUT', 500)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateRoomAction('id', updateRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return updated room when /rooms/id success', async () => {
      const result = await updateRoomAction('id', updateRequest)

      expect(result).toMatchObject({
        data: getRoomResponse('/rooms/id', 'PUT', 200).data,
      })
    })

    it('should call correct endpoint', async () => {
      await updateRoomAction('roomId', updateRequest)

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith('/rooms/roomId', {
        json: {
          buildingId: updateRequest.buildingId,
          name: updateRequest.name,
          type: updateRequest.type,
        },
      })
    })
  })
})
