import { beforeEach, describe, expect, it } from 'vitest'
import { getLecturerResponse } from '../../../test/mock/http-response/lecturer.response'
import { getLecturersQuery } from './lecturers.query'
import type { PaginatedData } from '../common/pagination'
import { LecturerType, type Lecturer } from './lecturer.types'
import { AcademicDegree, EmploymentStatus } from '../utils'
import httpClient from '../../../test/mock/http-client'
import type { PaginatedHTTPResponse } from '../common/http-client/common.http-client'

describe('LecturerQuery', () => {
  describe('getLecturersQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getLecturerResponse(
            '/lecturers',
            'GET',
            200,
          ) as PaginatedHTTPResponse<Lecturer>,
      )
    })

    it('should return error when /lecturers failed', async () => {
      const response = getLecturerResponse('/lecturers', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getLecturersQuery(httpClient)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return correct lecturers when /lecturers success', async () => {
      const result = await getLecturersQuery(httpClient)

      const expected = getLecturerResponse(
        '/lecturers',
        'GET',
        200,
      ) as PaginatedData<Lecturer>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getLecturersQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/lecturers',
        {},
        {},
      )
    })

    it('should call correct endpoint with filter params', async () => {
      const params = {
        search: 'budi',
        type: LecturerType.internal,
        programId: 'program-1',
        employmentStatus: EmploymentStatus.asn,
        academicDegree: AcademicDegree.doctorate,
        rankId: 'rank-1',
        functionalTitleId: 'ft-1',
      }
      await getLecturersQuery(httpClient, params)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/lecturers',
        {},
        params,
      )
    })

    it('should forward guest type filter param', async () => {
      const params = {
        type: LecturerType.guest,
        search: 'andi',
      }
      await getLecturersQuery(httpClient, params)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/lecturers',
        {},
        params,
      )
    })
  })
})
