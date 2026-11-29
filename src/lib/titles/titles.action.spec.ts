import { describe, expect, it, vi } from 'vitest'
import { createTitleAction } from './titles.action'
import { getTitleResponse } from '../../../test/mock/http-response/title.response'
import httpClient from '../common/http-client/http-client.browser'
import type { CreateTitleRequest } from './titles.schema'
import { TitleScope } from './titles.types'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getTitleResponse('/titles', 'POST', 201)
    }),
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
})
