import { describe, expect, it, vi } from 'vitest'
import {
  createTitleAction,
  deleteTitleAction,
  updateTitleAction,
} from './titles.action'
import { getTitleResponse } from '../../../test/mock/http-response/title.response'
import httpClient from '../common/http-client/http-client.browser'
import type { CreateTitleRequest, UpdateTitleRequest } from './titles.schema'
import { TitleScope } from './titles.types'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getTitleResponse('/titles', 'POST', 201)
    }),
    put: vi.fn().mockImplementation(() => {
      return getTitleResponse('/titles/id', 'PUT', 200)
    }),
    delete: vi
      .fn()
      .mockImplementation(() => getTitleResponse('/titles/id', 'DELETE', 204)),
  },
}))

describe('TitleAction', () => {
  describe('createTitleAction', () => {
    const createRequest: CreateTitleRequest = {
      name: 'Dekan',
      scope: TitleScope.faculty,
    }

    it('should return errors when name validation failed', async () => {
      const result = await createTitleAction({
        name: '',
        scope: TitleScope.faculty,
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
        },
      })
    })

    it('should return errors when scope validation failed', async () => {
      const result = await createTitleAction({
        name: 'Dekan',
        scope: '' as unknown as TitleScope,
      })

      expect(result).toMatchObject({
        errors: {
          scope: 'Wajib diisi',
        },
      })
    })

    it('should return error when /titles failed', async () => {
      const response = getTitleResponse('/titles', 'POST', 500)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createTitleAction(createRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return new title when /titles success', async () => {
      const result = await createTitleAction(createRequest)

      expect(result).toMatchObject({
        data: getTitleResponse('/titles', 'POST', 201).data,
      })
    })

    it('should call correct endpoint', async () => {
      await createTitleAction(createRequest)

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/titles', {
        json: {
          name: createRequest.name,
          scope: createRequest.scope,
        },
      })
    })
  })

  describe('deleteTitleAction', () => {
    it('should return error when /titles/id failed', async () => {
      const response = getTitleResponse('/titles/id', 'DELETE', 500)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteTitleAction('id')

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return success when /titles/id success', async () => {
      const result = await deleteTitleAction('id')

      expect(result).toMatchObject({
        data: true,
      })
    })

    it('should call correct endpoint', async () => {
      await deleteTitleAction('titleId')

      expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(
        '/titles/titleId',
        {},
      )
    })
  })

  describe('updateTitleAction', () => {
    const updateRequest: UpdateTitleRequest = {
      name: 'Dekan',
      scope: TitleScope.faculty,
    }

    it('should return errors when name validation failed', async () => {
      const result = await updateTitleAction('id', {
        ...updateRequest,
        name: '',
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
        },
      })
    })

    it('should return errors when scope validation failed', async () => {
      const result = await updateTitleAction('id', {
        ...updateRequest,
        scope: '' as unknown as TitleScope,
      })

      expect(result).toMatchObject({
        errors: {
          scope: 'Wajib diisi',
        },
      })
    })

    it('should return error when /titles/id returns 404', async () => {
      const response = getTitleResponse('/titles/id', 'PUT', 404)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateTitleAction('id', updateRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return error when /titles/id failed', async () => {
      const response = getTitleResponse('/titles/id', 'PUT', 500)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateTitleAction('id', updateRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return updated title when /titles/id success', async () => {
      const result = await updateTitleAction('id', updateRequest)

      expect(result).toMatchObject({
        data: getTitleResponse('/titles/id', 'PUT', 200).data,
      })
    })

    it('should call correct endpoint with full payload', async () => {
      await updateTitleAction('titleId', updateRequest)

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith(
        '/titles/titleId',
        {
          json: {
            name: updateRequest.name,
            scope: updateRequest.scope,
          },
        },
      )
    })
  })
})
