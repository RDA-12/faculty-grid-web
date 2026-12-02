import { describe, expect, it, vi } from 'vitest'
import { createTermAction, deleteTermAction } from './terms.action'
import { getTermResponse } from '../../../test/mock/http-response/term.response'
import httpClient from '../common/http-client/http-client.browser'
import type { CreateTermRequest } from './terms.schema'
import { TermStatus } from './term.types'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getTermResponse('/terms', 'POST', 201)
    }),
    delete: vi
      .fn()
      .mockImplementation(() => getTermResponse('/terms/id', 'DELETE', 204)),
  },
}))

describe('TermsAction', () => {
  describe('createTermAction', () => {
    const createRequest: CreateTermRequest = {
      academicYearId: '01a2029d-5106-7e9e-9f28-f108b95c930c',
      name: 'Semester Ganjil',
      startDate: '2026-08-01',
      endDate: '2026-12-31',
      status: TermStatus.planned,
    }

    it('should return errors when validation failed', async () => {
      const result = await createTermAction({
        academicYearId: '',
        name: '',
        startDate: '',
        endDate: '',
        status: 'invalid' as TermStatus,
      })

      expect(result).toMatchObject({
        errors: {
          academicYearId: 'Wajib diisi',
          name: 'Wajib diisi',
          startDate: 'Wajib diisi',
          endDate: 'Wajib diisi',
          status: 'Wajib diisi',
        },
      })
    })

    it('should return errors when date format is invalid', async () => {
      const result = await createTermAction({
        ...createRequest,
        startDate: '01-08-2026',
        endDate: 'invalid-date',
      })

      expect(result).toMatchObject({
        errors: {
          startDate: 'Format tanggal tidak valid',
          endDate: 'Format tanggal tidak valid',
        },
      })
    })

    it('should return error when endDate is not after startDate', async () => {
      const result = await createTermAction({
        ...createRequest,
        startDate: '2026-12-31',
        endDate: '2026-08-01',
      })

      expect(result).toMatchObject({
        errors: {
          endDate: 'Tanggal selesai harus setelah tanggal mulai',
        },
      })
    })

    it('should return error when /terms returns 401', async () => {
      const response = getTermResponse('/terms', 'POST', 401)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createTermAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 401, ...response.error },
      })
    })

    it('should return error when /terms returns 409', async () => {
      const response = getTermResponse('/terms', 'POST', 409)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createTermAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /terms failed', async () => {
      const response = getTermResponse('/terms', 'POST', 500)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createTermAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return new term when /terms success', async () => {
      const result = await createTermAction(createRequest)

      expect(result).toMatchObject({
        data: getTermResponse('/terms', 'POST', 201).data,
      })
    })

    it('should call correct endpoint', async () => {
      await createTermAction(createRequest)

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/terms', {
        json: {
          academicYearId: createRequest.academicYearId,
          name: createRequest.name,
          startDate: createRequest.startDate,
          endDate: createRequest.endDate,
          status: createRequest.status,
        },
      })
    })
  })

  describe('deleteTermAction', () => {
    it('should return error when /terms/id returns 409', async () => {
      const response = getTermResponse('/terms/id', 'DELETE', 409)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteTermAction('id')

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /terms/id failed', async () => {
      const response = getTermResponse('/terms/id', 'DELETE', 500)
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteTermAction('id')

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return success when /terms/id success', async () => {
      const result = await deleteTermAction('id')

      expect(result).toMatchObject({
        data: true,
      })
    })

    it('should call correct endpoint', async () => {
      await deleteTermAction('termId')

      expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(
        '/terms/termId',
        {},
      )
    })
  })
})
