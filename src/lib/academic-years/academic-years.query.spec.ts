import { beforeEach, describe, expect, it } from 'vitest'
import { getAcademicYearResponse } from '../../../test/mock/http-response/academic-year.response'
import { getAcademicYearsQuery } from './academic-years.query'
import type { PaginatedData } from '../common/pagination'
import { AcademicYearStatus, type AcademicYear } from './academic-year.types'
import httpClient from '../../../test/mock/http-client'
import type { PaginatedHTTPResponse } from '../common/http-client/common.http-client'

describe('AcademicYearsQuery', () => {
  describe('getAcademicYearsQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getAcademicYearResponse(
            '/academic-years',
            'GET',
            200,
          ) as PaginatedHTTPResponse<AcademicYear>,
      )
    })

    it('should return error when /academic-years failed', async () => {
      const response = getAcademicYearResponse('/academic-years', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getAcademicYearsQuery(httpClient)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return correct academic years when /academic-years success', async () => {
      const result = await getAcademicYearsQuery(httpClient)

      const expected = getAcademicYearResponse(
        '/academic-years',
        'GET',
        200,
      ) as PaginatedData<AcademicYear>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getAcademicYearsQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/academic-years',
        {},
        {},
      )
    })

    it('should call correct endpoint with params', async () => {
      await getAcademicYearsQuery(httpClient, {
        search: '2026',
        status: AcademicYearStatus.active,
      })

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/academic-years',
        {},
        { search: '2026', status: AcademicYearStatus.active },
      )
    })
  })
})
