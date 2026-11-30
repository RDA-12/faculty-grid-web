import { describe, expect, it, vi } from 'vitest'
import { createBuildingAction } from './buildings.action'
import { getBuildingResponse } from '../../../test/mock/http-response/building.response'
import httpClient from '../common/http-client/http-client.browser'
import type { CreateBuildingRequest } from './buildings.schema'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getBuildingResponse('/buildings', 'POST', 200)
    }),
  },
}))

describe('BuildingsAction', () => {
  describe('createBuildingAction', () => {
    const createRequest: CreateBuildingRequest = {
      name: 'building name',
    }

    it('should return errors when validation failed', async () => {
      const result = await createBuildingAction({
        name: '',
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
        },
      })
    })

    it('should return error when /buildings failed', async () => {
      const response = getBuildingResponse('/buildings', 'POST', 500)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createBuildingAction(createRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return new building when /buildings success', async () => {
      const result = await createBuildingAction(createRequest)

      expect(result).toMatchObject({
        data: getBuildingResponse('/buildings', 'POST', 200).data,
      })
    })

    it('should call correct endpoint', async () => {
      await createBuildingAction(createRequest)

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/buildings', {
        json: {
          name: createRequest.name,
        },
      })
    })
  })
})
