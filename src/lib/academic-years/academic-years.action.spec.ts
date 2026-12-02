import { describe, expect, it, vi } from 'vitest'
import {
  createAcademicYearAction,
  deleteAcademicYearAction,
  updateAcademicYearAction,
} from './academic-years.action'
import { getAcademicYearResponse } from '../../../test/mock/http-response/academic-year.response'
import httpClient from '../common/http-client/http-client.browser'
import type {
  CreateAcademicYearRequest,
  UpdateAcademicYearRequest,
} from './academic-years.schema'
import { AcademicYearStatus } from './academic-year.types'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getAcademicYearResponse('/academic-years', 'POST', 201)
    }),
    put: vi.fn().mockImplementation(() => {
      return getAcademicYearResponse('/academic-years/id', 'PUT', 200)
    }),
    delete: vi
      .fn()
      .mockImplementation(() =>
        getAcademicYearResponse('/academic-years/id', 'DELETE', 204),
      ),
  },
}))

describe('AcademicYearsAction', () => {
  describe('createAcademicYearAction', () => {
    const createRequest: CreateAcademicYearRequest = {
      name: '2026/2027',
      startDate: '2026-08-01',
      endDate: '2027-07-31',
      status: AcademicYearStatus.planned,
    }

    it('should return errors when validation failed', async () => {
      const result = await createAcademicYearAction({
        name: '',
        startDate: '',
        endDate: '',
        status: 'invalid' as AcademicYearStatus,
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
          startDate: 'Wajib diisi',
          endDate: 'Wajib diisi',
          status: 'Wajib diisi',
        },
      })
    })

    it('should return errors when date format is invalid', async () => {
      const result = await createAcademicYearAction({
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
      const result = await createAcademicYearAction({
        ...createRequest,
        startDate: '2027-07-31',
        endDate: '2026-08-01',
      })

      expect(result).toMatchObject({
        errors: {
          endDate: 'Tanggal selesai harus setelah tanggal mulai',
        },
      })
    })

    it('should return error when /academic-years returns 401', async () => {
      const response = getAcademicYearResponse('/academic-years', 'POST', 401)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createAcademicYearAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 401, ...response.error },
      })
    })

    it('should return error when /academic-years returns 409', async () => {
      const response = getAcademicYearResponse('/academic-years', 'POST', 409)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createAcademicYearAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /academic-years failed', async () => {
      const response = getAcademicYearResponse('/academic-years', 'POST', 500)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createAcademicYearAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return new academic year when /academic-years success', async () => {
      const result = await createAcademicYearAction(createRequest)

      expect(result).toMatchObject({
        data: getAcademicYearResponse('/academic-years', 'POST', 201).data,
      })
    })

    it('should call correct endpoint', async () => {
      await createAcademicYearAction(createRequest)

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith(
        '/academic-years',
        {
          json: {
            name: createRequest.name,
            startDate: createRequest.startDate,
            endDate: createRequest.endDate,
            status: createRequest.status,
          },
        },
      )
    })
  })

  describe('deleteAcademicYearAction', () => {
    it('should return error when /academic-years/id returns 409', async () => {
      const response = getAcademicYearResponse(
        '/academic-years/id',
        'DELETE',
        409,
      )
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteAcademicYearAction('id')

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /academic-years/id failed', async () => {
      const response = getAcademicYearResponse(
        '/academic-years/id',
        'DELETE',
        500,
      )
      vi.mocked(httpClient.delete).mockImplementationOnce(async () => {
        return response
      })

      const result = await deleteAcademicYearAction('id')

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return success when /academic-years/id success', async () => {
      const result = await deleteAcademicYearAction('id')

      expect(result).toMatchObject({
        data: true,
      })
    })

    it('should call correct endpoint', async () => {
      await deleteAcademicYearAction('ayId')

      expect(httpClient.delete).toHaveBeenCalledExactlyOnceWith(
        '/academic-years/ayId',
        {},
      )
    })
  })

  describe('updateAcademicYearAction', () => {
    const updateRequest: UpdateAcademicYearRequest = {
      name: '2026/2027',
      startDate: '2026-08-01',
      endDate: '2027-07-31',
      status: AcademicYearStatus.active,
    }

    it('should return errors when validation failed', async () => {
      const result = await updateAcademicYearAction('ayId', {
        name: '',
        startDate: '',
        endDate: '',
        status: 'invalid' as AcademicYearStatus,
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
          startDate: 'Wajib diisi',
          endDate: 'Wajib diisi',
          status: 'Wajib diisi',
        },
      })
    })

    it('should return errors when date format is invalid', async () => {
      const result = await updateAcademicYearAction('ayId', {
        ...updateRequest,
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
      const result = await updateAcademicYearAction('ayId', {
        ...updateRequest,
        startDate: '2027-07-31',
        endDate: '2026-08-01',
      })

      expect(result).toMatchObject({
        errors: {
          endDate: 'Tanggal selesai harus setelah tanggal mulai',
        },
      })
    })

    it('should return error when /academic-years/id returns 401', async () => {
      const response = getAcademicYearResponse('/academic-years/id', 'PUT', 401)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateAcademicYearAction('ayId', updateRequest)

      expect(result).toMatchObject({
        error: { status: 401, ...response.error },
      })
    })

    it('should return error when /academic-years/id returns 404', async () => {
      const response = getAcademicYearResponse('/academic-years/id', 'PUT', 404)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateAcademicYearAction('ayId', updateRequest)

      expect(result).toMatchObject({
        error: { status: 404, ...response.error },
      })
    })

    it('should return error when /academic-years/id returns 409', async () => {
      const response = getAcademicYearResponse('/academic-years/id', 'PUT', 409)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateAcademicYearAction('ayId', updateRequest)

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /academic-years/id failed', async () => {
      const response = getAcademicYearResponse('/academic-years/id', 'PUT', 500)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateAcademicYearAction('ayId', updateRequest)

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return updated academic year when /academic-years/id success', async () => {
      const result = await updateAcademicYearAction('ayId', updateRequest)

      expect(result).toMatchObject({
        data: getAcademicYearResponse('/academic-years/id', 'PUT', 200).data,
      })
    })

    it('should call correct endpoint', async () => {
      await updateAcademicYearAction('ayId', updateRequest)

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith(
        '/academic-years/ayId',
        {
          json: {
            name: updateRequest.name,
            startDate: updateRequest.startDate,
            endDate: updateRequest.endDate,
            status: updateRequest.status,
          },
        },
      )
    })
  })
})
