import { beforeEach, describe, expect, it } from 'vitest'
import { getStaffResponse } from '../../../test/mock/http-response/staff.response'
import { getStaffQuery } from './staff.query'
import type { PaginatedData } from '../common/pagination'
import type { Staff } from './staff.types'
import { AcademicDegree, EmploymentStatus } from '../utils'
import httpClient from '../../../test/mock/http-client'
import type { PaginatedHTTPResponse } from '../common/http-client/common.http-client'

describe('StaffQuery', () => {
  describe('getStaffQuery', () => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async (_endpoint, _options, _params) =>
          getStaffResponse(
            '/staff',
            'GET',
            200,
          ) as PaginatedHTTPResponse<Staff>,
      )
    })

    it('should return error when /staff failed', async () => {
      const response = getStaffResponse('/staff', 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => {
        return {
          status: response.status,
          error: response.error,
        }
      })

      const result = await getStaffQuery(httpClient)

      expect(result).toMatchObject({
        error: {
          status: 500,
          ...response.error,
        },
      })
    })

    it('should return correct staff when /staff success', async () => {
      const result = await getStaffQuery(httpClient)

      const expected = getStaffResponse(
        '/staff',
        'GET',
        200,
      ) as PaginatedData<Staff>
      expect(result).toMatchObject({
        data: {
          data: expected.data,
          pagination: expected.pagination,
        },
      })
    })

    it('should call correct endpoint', async () => {
      await getStaffQuery(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith('/staff', {}, {})
    })

    it('should call correct endpoint with params', async () => {
      const params = {
        search: 'siti',
        facultyId: 'faculty-1',
        programId: 'program-1',
        employmentStatus: EmploymentStatus.asn,
        academicDegree: AcademicDegree.bachelor,
        rankId: 'rank-1',
        functionalTitleId: 'ft-1',
        page: 2,
        pageSize: 25,
      }
      await getStaffQuery(httpClient, params)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(
        '/staff',
        {},
        params,
      )
    })
  })
})
