import { describe, expect, it, vi } from 'vitest'
import {
  createRankAction,
  deleteRankAction,
  updateRankAction,
} from './rank.action'
import { getRankResponse } from '../../../test/mock/http-response/rank.response'
import httpClient from '../common/http-client/http-client.browser'
import type { CreateRankRequest, UpdateRankRequest } from './rank.schema'
import { RankType } from './rank.types'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getRankResponse('/ranks', 'POST', 200)
    }),
    put: vi.fn().mockImplementation(() => {
      return getRankResponse('/ranks/id', 'PUT', 200)
    }),
    delete: vi
      .fn()
      .mockImplementation(() => getRankResponse('/ranks/id', 'DELETE', 204)),
  },
}))

describe('RankAction', () => {
  describe('createRankAction', () => {
    const createRequest: CreateRankRequest = {
      name: 'Penata Muda (III/a)',
      shortName: 'Penda Tk. 1 III/a',
      type: RankType.asn,
    }

    it('should return errors when name validation failed', async () => {
      const result = await createRankAction({
        ...createRequest,
        name: '',
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
        },
      })
    })

    it('should return errors when shortName validation failed', async () => {
      const result = await createRankAction({
        ...createRequest,
        shortName: '',
      })

      expect(result).toMatchObject({
        errors: {
          shortName: 'Wajib diisi',
        },
      })
    })

    it('should return errors when type validation failed', async () => {
      const result = await createRankAction({
        ...createRequest,
        type: '' as unknown as RankType,
      })

      expect(result).toMatchObject({
        errors: {
          type: 'Wajib diisi',
        },
      })
    })

    it('should return error when /ranks failed', async () => {
      const response = getRankResponse('/ranks', 'POST', 500)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createRankAction(createRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return new rank when /ranks success', async () => {
      const result = await createRankAction(createRequest)

      expect(result).toMatchObject({
        data: getRankResponse('/ranks', 'POST', 200).data,
      })
    })

    it('should call correct endpoint', async () => {
      await createRankAction(createRequest)

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/ranks', {
        json: {
          name: createRequest.name,
          shortName: createRequest.shortName,
          type: createRequest.type,
        },
      })
    })
  })

  describe('deleteRankAction', () => {
    it('should return error when /ranks/id failed', async () => {
      const response = getRankResponse('/ranks/id', 'DELETE', 500)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteRankAction('id')

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return success when /ranks/id success', async () => {
      const result = await deleteRankAction('id')

      expect(result).toMatchObject({
        data: true,
      })
    })

    it('should call correct endpoint', async () => {
      await deleteRankAction('rankId')

      expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(
        '/ranks/rankId',
        {},
      )
    })
  })

  describe('updateRankAction', () => {
    const updateRequest: UpdateRankRequest = {
      name: 'Penata Muda (III/a)',
      shortName: 'Penda Tk. 1 III/a',
      type: RankType.asn,
    }

    it('should return errors when name validation failed', async () => {
      const result = await updateRankAction('id', {
        ...updateRequest,
        name: '',
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
        },
      })
    })

    it('should return errors when shortName validation failed', async () => {
      const result = await updateRankAction('id', {
        ...updateRequest,
        shortName: '',
      })

      expect(result).toMatchObject({
        errors: {
          shortName: 'Wajib diisi',
        },
      })
    })

    it('should return errors when type validation failed', async () => {
      const result = await updateRankAction('id', {
        ...updateRequest,
        type: '' as unknown as RankType,
      })

      expect(result).toMatchObject({
        errors: {
          type: 'Wajib diisi',
        },
      })
    })

    it('should return error when /ranks/id returns 404', async () => {
      const response = getRankResponse('/ranks/id', 'PUT', 404)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateRankAction('id', updateRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return error when /ranks/id failed', async () => {
      const response = getRankResponse('/ranks/id', 'PUT', 500)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateRankAction('id', updateRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return updated rank when /ranks/id success', async () => {
      const result = await updateRankAction('id', updateRequest)

      expect(result).toMatchObject({
        data: getRankResponse('/ranks/id', 'PUT', 200).data,
      })
    })

    it('should call correct endpoint with full payload', async () => {
      await updateRankAction('rankId', updateRequest)

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith('/ranks/rankId', {
        json: {
          name: updateRequest.name,
          shortName: updateRequest.shortName,
          type: updateRequest.type,
        },
      })
    })
  })
})
