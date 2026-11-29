import { describe, expect, it, vi } from 'vitest'
import {
  createFunctionalTitleAction,
  deleteFunctionalTitleAction,
} from './functional-titles.action'
import { getFunctionalTitleResponse } from '../../../test/mock/http-response/functional-title.response'
import httpClient from '../common/http-client/http-client.browser'
import type { CreateFunctionalTitleRequest } from './functional-titles.schema'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getFunctionalTitleResponse('/functional-titles', 'POST', 201)
    }),
    delete: vi
      .fn()
      .mockImplementation(() =>
        getFunctionalTitleResponse('/functional-titles/id', 'DELETE', 204),
      ),
  },
}))

describe('FunctionalTitleAction', () => {
  describe('createFunctionalTitleAction', () => {
    const createRequest: CreateFunctionalTitleRequest = {
      name: 'Lektor',
    }

    it('should return errors when name validation failed', async () => {
      const result = await createFunctionalTitleAction({
        name: '',
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
        },
      })
    })

    it('should return error when /functional-titles failed', async () => {
      const response = getFunctionalTitleResponse(
        '/functional-titles',
        'POST',
        500,
      )
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createFunctionalTitleAction(createRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return new functional title when /functional-titles success', async () => {
      const result = await createFunctionalTitleAction(createRequest)

      expect(result).toMatchObject({
        data: getFunctionalTitleResponse('/functional-titles', 'POST', 201)
          .data,
      })
    })

    it('should call correct endpoint', async () => {
      await createFunctionalTitleAction(createRequest)

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith(
        '/functional-titles',
        {
          json: {
            name: createRequest.name,
          },
        },
      )
    })
  })

  describe('deleteFunctionalTitleAction', () => {
    it('should return error when /functional-titles/id failed', async () => {
      const response = getFunctionalTitleResponse(
        '/functional-titles/id',
        'DELETE',
        500,
      )
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteFunctionalTitleAction('id')

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return success when /functional-titles/id success', async () => {
      const result = await deleteFunctionalTitleAction('id')

      expect(result).toMatchObject({
        data: true,
      })
    })

    it('should call correct endpoint', async () => {
      await deleteFunctionalTitleAction('functionalTitleId')

      expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(
        '/functional-titles/functionalTitleId',
        {},
      )
    })
  })
})
