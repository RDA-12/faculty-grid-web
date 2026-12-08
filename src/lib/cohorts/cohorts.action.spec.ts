import { describe, expect, it, vi } from 'vitest'
import {
  createCohortAction,
  deleteCohortAction,
  updateCohortAction,
} from './cohorts.action'
import { CohortStatus } from './cohort.types'
import type { CreateCohortRequest, UpdateCohortRequest } from './cohorts.schema'
import { getCohortResponse } from '../../../test/mock/http-response/cohort.response'
import httpClient from '../common/http-client/http-client.browser'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getCohortResponse('/cohorts', 'POST', 201)
    }),
    put: vi.fn().mockImplementation(() => {
      return getCohortResponse('/cohorts/id', 'PUT', 200)
    }),
    delete: vi.fn().mockImplementation(() => {
      return getCohortResponse('/cohorts/id', 'DELETE', 204)
    }),
  },
}))

describe('CohortsAction', () => {
  describe('createCohortAction', () => {
    const createRequest: CreateCohortRequest = {
      name: 'Angkatan 2026',
      entryYear: 2026,
      status: CohortStatus.active,
    }

    it('should return errors when validation failed', async () => {
      const result = await createCohortAction({
        name: '',
        entryYear: Number.NaN,
        status: 'invalid' as CohortStatus,
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
          entryYear: 'Wajib diisi',
          status: 'Wajib diisi',
        },
      })
    })

    it('should return error when entryYear is not an integer', async () => {
      const result = await createCohortAction({
        ...createRequest,
        entryYear: 2026.5,
      })

      expect(result).toMatchObject({
        errors: {
          entryYear: 'Harus berupa bilangan bulat',
        },
      })
    })

    it('should return error when entryYear is less than 1900', async () => {
      const result = await createCohortAction({
        ...createRequest,
        entryYear: 1899,
      })

      expect(result).toMatchObject({
        errors: {
          entryYear: 'Minimal 1900',
        },
      })
    })

    it('should return error when entryYear is greater than 2100', async () => {
      const result = await createCohortAction({
        ...createRequest,
        entryYear: 2101,
      })

      expect(result).toMatchObject({
        errors: {
          entryYear: 'Maksimal 2100',
        },
      })
    })

    it('should return error when /cohorts returns 401', async () => {
      const response = getCohortResponse('/cohorts', 'POST', 401)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createCohortAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 401, ...response.error },
      })
    })

    it('should return error when /cohorts returns 409', async () => {
      const response = getCohortResponse('/cohorts', 'POST', 409)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createCohortAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /cohorts failed', async () => {
      const response = getCohortResponse('/cohorts', 'POST', 500)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createCohortAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return new cohort when /cohorts success', async () => {
      const result = await createCohortAction(createRequest)

      expect(result).toMatchObject({
        data: getCohortResponse('/cohorts', 'POST', 201).data,
      })
    })

    it('should call correct endpoint', async () => {
      await createCohortAction(createRequest)

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/cohorts', {
        json: {
          name: createRequest.name,
          entryYear: createRequest.entryYear,
          status: createRequest.status,
        },
      })
    })
  })

  describe('deleteCohortAction', () => {
    it('should return error when /cohorts/id returns 401', async () => {
      const response = getCohortResponse('/cohorts/id', 'DELETE', 401)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteCohortAction('id')

      expect(result).toMatchObject({
        error: { status: 401, ...response.error },
      })
    })

    it('should return error when /cohorts/id returns 404', async () => {
      const response = getCohortResponse('/cohorts/id', 'DELETE', 404)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteCohortAction('id')

      expect(result).toMatchObject({
        error: { status: 404, ...response.error },
      })
    })

    it('should return error when /cohorts/id failed', async () => {
      const response = getCohortResponse('/cohorts/id', 'DELETE', 500)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteCohortAction('id')

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return success when /cohorts/id success', async () => {
      const result = await deleteCohortAction('id')

      expect(result).toMatchObject({
        data: true,
      })
    })

    it('should call correct endpoint', async () => {
      await deleteCohortAction('cohortId')

      expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(
        '/cohorts/cohortId',
        {},
      )
    })
  })

  describe('updateCohortAction', () => {
    const updateRequest: UpdateCohortRequest = {
      name: 'Angkatan 2026 Revisi',
      entryYear: 2026,
      status: CohortStatus.graduated,
    }

    it('should return errors when validation failed', async () => {
      const result = await updateCohortAction('id', {
        name: '',
        entryYear: Number.NaN,
        status: 'invalid' as CohortStatus,
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
          entryYear: 'Wajib diisi',
          status: 'Wajib diisi',
        },
      })
    })

    it('should return error when entryYear is not an integer', async () => {
      const result = await updateCohortAction('id', {
        ...updateRequest,
        entryYear: 2026.5,
      })

      expect(result).toMatchObject({
        errors: {
          entryYear: 'Harus berupa bilangan bulat',
        },
      })
    })

    it('should return error when entryYear is less than 1900', async () => {
      const result = await updateCohortAction('id', {
        ...updateRequest,
        entryYear: 1899,
      })

      expect(result).toMatchObject({
        errors: {
          entryYear: 'Minimal 1900',
        },
      })
    })

    it('should return error when entryYear is greater than 2100', async () => {
      const result = await updateCohortAction('id', {
        ...updateRequest,
        entryYear: 2101,
      })

      expect(result).toMatchObject({
        errors: {
          entryYear: 'Maksimal 2100',
        },
      })
    })

    it('should return error when /cohorts/id returns 401', async () => {
      const response = getCohortResponse('/cohorts/id', 'PUT', 401)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateCohortAction('id', updateRequest)

      expect(result).toMatchObject({
        error: { status: 401, ...response.error },
      })
    })

    it('should return error when /cohorts/id returns 404', async () => {
      const response = getCohortResponse('/cohorts/id', 'PUT', 404)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateCohortAction('id', updateRequest)

      expect(result).toMatchObject({
        error: { status: 404, ...response.error },
      })
    })

    it('should return error when /cohorts/id returns 409', async () => {
      const response = getCohortResponse('/cohorts/id', 'PUT', 409)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateCohortAction('id', updateRequest)

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /cohorts/id failed', async () => {
      const response = getCohortResponse('/cohorts/id', 'PUT', 500)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateCohortAction('id', updateRequest)

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return updated cohort when /cohorts/id success', async () => {
      const result = await updateCohortAction('id', updateRequest)

      expect(result).toMatchObject({
        data: getCohortResponse('/cohorts/id', 'PUT', 200).data,
      })
    })

    it('should call correct endpoint', async () => {
      await updateCohortAction('cohortId', updateRequest)

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith(
        '/cohorts/cohortId',
        {
          json: {
            name: updateRequest.name,
            entryYear: updateRequest.entryYear,
            status: updateRequest.status,
          },
        },
      )
    })
  })
})
