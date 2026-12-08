import { beforeEach, describe, expect, it } from 'vitest'
import { getReportResponse } from '../../../test/mock/http-response/report.response'
import httpClient from '../../../test/mock/http-client'
import type { HTTPResponse } from '../common/http-client/common.http-client'
import {
  getCourseReportQuery,
  getFacultyReportQuery,
  getFunctionalTitleReportQuery,
  getGuestLecturerReportQuery,
  getInternalLecturerReportQuery,
  getProgramReportQuery,
  getRankReportQuery,
} from './reports.query'

const reportCases = [
  {
    name: 'getFacultyReportQuery',
    endpoint: '/reports/faculties' as const,
    queryFn: getFacultyReportQuery,
  },
  {
    name: 'getProgramReportQuery',
    endpoint: '/reports/programs' as const,
    queryFn: getProgramReportQuery,
  },
  {
    name: 'getRankReportQuery',
    endpoint: '/reports/ranks' as const,
    queryFn: getRankReportQuery,
  },
  {
    name: 'getFunctionalTitleReportQuery',
    endpoint: '/reports/functional-titles' as const,
    queryFn: getFunctionalTitleReportQuery,
  },
  {
    name: 'getInternalLecturerReportQuery',
    endpoint: '/reports/lecturers/internal' as const,
    queryFn: getInternalLecturerReportQuery,
  },
  {
    name: 'getGuestLecturerReportQuery',
    endpoint: '/reports/lecturers/guest' as const,
    queryFn: getGuestLecturerReportQuery,
  },
  {
    name: 'getCourseReportQuery',
    endpoint: '/reports/courses' as const,
    queryFn: getCourseReportQuery,
  },
]

describe('ReportsQuery', () => {
  describe.each(reportCases)('$name', ({ endpoint, queryFn }) => {
    beforeEach(() => {
      httpClient.get.mockImplementation(
        async () =>
          getReportResponse(endpoint, 'GET', 200) as HTTPResponse<unknown>,
      )
    })

    it('should call correct endpoint', async () => {
      await queryFn(httpClient)

      expect(httpClient.get).toHaveBeenCalledExactlyOnceWith(endpoint, {})
    })

    it(`should return report data when ${endpoint} succeeds`, async () => {
      const result = await queryFn(httpClient)

      const expected = getReportResponse(
        endpoint,
        'GET',
        200,
      ) as HTTPResponse<unknown>
      expect(result).toStrictEqual({
        data: expected.data,
      })
    })

    it(`should return 401 error when ${endpoint} returns unauthorized`, async () => {
      const response = getReportResponse(endpoint, 'GET', 401)
      httpClient.get.mockImplementationOnce(async () => ({
        status: response.status,
        error: response.error,
      }))

      const result = await queryFn(httpClient)

      expect(result).toStrictEqual({
        error: {
          status: 401,
          ...response.error,
        },
      })
    })

    it(`should return 500 error when ${endpoint} fails`, async () => {
      const response = getReportResponse(endpoint, 'GET', 500)
      httpClient.get.mockImplementationOnce(async () => ({
        status: response.status,
        error: response.error,
      }))

      const result = await queryFn(httpClient)

      expect(result).toStrictEqual({
        error: {
          status: 500,
          ...response.error,
        },
      })
    })
  })
})
