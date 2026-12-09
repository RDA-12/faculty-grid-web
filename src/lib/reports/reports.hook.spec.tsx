import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'
import { internalError } from '../../../test/mock/http-response/common.response'
import type { HTTPClient } from '../common/http-client/common.http-client'
import { queryClient } from '../common/query-client'
import type { ActionState, ResponseError } from '../common/types'
import type { QueryHookOptions } from '../common/use-query-result'
import {
  COURSE_REPORT_KEY,
  FACULTY_REPORT_KEY,
  FUNCTIONAL_TITLE_REPORT_KEY,
  GUEST_LECTURER_REPORT_KEY,
  INTERNAL_LECTURER_REPORT_KEY,
  PROGRAM_REPORT_KEY,
  RANK_REPORT_KEY,
  REPORTS_KEY,
  useCourseReport,
  useFacultyReport,
  useFunctionalTitleReport,
  useGuestLecturerReport,
  useInternalLecturerReport,
  useProgramReport,
  useRankReport,
} from './reports.hook'
import {
  getCourseReportQuery,
  getFacultyReportQuery,
  getFunctionalTitleReportQuery,
  getGuestLecturerReportQuery,
  getInternalLecturerReportQuery,
  getProgramReportQuery,
  getRankReportQuery,
} from './reports.query'

vi.mock('./reports.query', () => ({
  getFacultyReportQuery: vi.fn().mockResolvedValue({
    data: {
      totalFaculties: 5,
      totalPrograms: 12,
      totalInternalLecturers: 48,
      totalStaff: 20,
    },
  }),
  getProgramReportQuery: vi.fn().mockResolvedValue({
    data: {
      totalPrograms: 12,
      programsByDegreeLevel: {
        bachelor: 8,
        master: 3,
        doctorate: 1,
      },
      totalCourses: 120,
      totalInternalLecturers: 48,
      totalProgramStaff: 15,
    },
  }),
  getRankReportQuery: vi.fn().mockResolvedValue({
    data: {
      totalRanks: 10,
      ranksByType: {
        asn: 6,
        military: 4,
      },
      topLecturerRanks: [
        {
          id: 'rank-1',
          name: 'Penata Muda',
          shortName: 'III/a',
          type: 'asn',
          count: 14,
        },
      ],
      topStaffRanks: [],
    },
  }),
  getFunctionalTitleReportQuery: vi.fn().mockResolvedValue({
    data: {
      totalFunctionalTitles: 8,
      topLecturerFunctionalTitles: [
        {
          id: 'ft-1',
          name: 'Lektor',
          count: 18,
        },
      ],
      topStaffFunctionalTitles: [],
    },
  }),
  getInternalLecturerReportQuery: vi.fn().mockResolvedValue({
    data: {
      total: 48,
      byEmploymentStatus: {
        asn: 30,
        military: 8,
        contract: 10,
      },
      byAcademicDegree: {
        bachelor: 4,
        master: 28,
        doctorate: 16,
      },
      topFaculties: [
        {
          id: 'faculty-1',
          name: 'Fakultas Teknik',
          count: 20,
        },
      ],
      topPrograms: [
        {
          id: 'program-1',
          name: 'Informatika',
          degreeLevel: 'bachelor',
          count: 12,
        },
      ],
    },
  }),
  getGuestLecturerReportQuery: vi.fn().mockResolvedValue({
    data: {
      total: 14,
      byAcademicDegree: {
        bachelor: 2,
        master: 7,
        doctorate: 5,
      },
    },
  }),
  getCourseReportQuery: vi.fn().mockResolvedValue({
    data: {
      totalCourses: 120,
      byCourseType: {
        mandatory: 90,
        elective: 30,
      },
      byDeliveryType: {
        theory: 85,
        labwork: 35,
      },
      topFaculties: [],
      topPrograms: [],
    },
  }),
}))

type ReportHookResult<T> = {
  report: T | null
  error: ResponseError | null
  isLoading: boolean
  refresh: () => void
}

type ReportHookCase<T = any> = {
  name: string
  useReport: (
    initialState?: ActionState<null, T>,
    options?: QueryHookOptions<T>,
  ) => ReportHookResult<T>
  queryFn: (httpClient: HTTPClient) => Promise<ActionState<null, T>>
  queryKey: readonly string[]
  sampleData: T
  refreshedData: T
}

function createHookCase<T>(testCase: ReportHookCase<T>): ReportHookCase {
  return testCase
}

const hookCases: ReportHookCase[] = [
  createHookCase({
    name: 'useFacultyReport',
    useReport: useFacultyReport,
    queryFn: getFacultyReportQuery,
    queryKey: FACULTY_REPORT_KEY,
    sampleData: {
      totalFaculties: 5,
      totalPrograms: 12,
      totalInternalLecturers: 48,
      totalStaff: 20,
    },
    refreshedData: {
      totalFaculties: 6,
      totalPrograms: 14,
      totalInternalLecturers: 50,
      totalStaff: 22,
    },
  }),
  createHookCase({
    name: 'useProgramReport',
    useReport: useProgramReport,
    queryFn: getProgramReportQuery,
    queryKey: PROGRAM_REPORT_KEY,
    sampleData: {
      totalPrograms: 12,
      programsByDegreeLevel: {
        bachelor: 8,
        master: 3,
        doctorate: 1,
      },
      totalCourses: 120,
      totalInternalLecturers: 48,
      totalProgramStaff: 15,
    },
    refreshedData: {
      totalPrograms: 13,
      programsByDegreeLevel: {
        bachelor: 9,
        master: 3,
        doctorate: 1,
      },
      totalCourses: 125,
      totalInternalLecturers: 50,
      totalProgramStaff: 16,
    },
  }),
  createHookCase({
    name: 'useRankReport',
    useReport: useRankReport,
    queryFn: getRankReportQuery,
    queryKey: RANK_REPORT_KEY,
    sampleData: {
      totalRanks: 10,
      ranksByType: {
        asn: 6,
        military: 4,
      },
      topLecturerRanks: [],
      topStaffRanks: [],
    },
    refreshedData: {
      totalRanks: 11,
      ranksByType: {
        asn: 7,
        military: 4,
      },
      topLecturerRanks: [],
      topStaffRanks: [],
    },
  }),
  createHookCase({
    name: 'useFunctionalTitleReport',
    useReport: useFunctionalTitleReport,
    queryFn: getFunctionalTitleReportQuery,
    queryKey: FUNCTIONAL_TITLE_REPORT_KEY,
    sampleData: {
      totalFunctionalTitles: 8,
      topLecturerFunctionalTitles: [],
      topStaffFunctionalTitles: [],
    },
    refreshedData: {
      totalFunctionalTitles: 9,
      topLecturerFunctionalTitles: [],
      topStaffFunctionalTitles: [],
    },
  }),
  createHookCase({
    name: 'useInternalLecturerReport',
    useReport: useInternalLecturerReport,
    queryFn: getInternalLecturerReportQuery,
    queryKey: INTERNAL_LECTURER_REPORT_KEY,
    sampleData: {
      total: 48,
      byEmploymentStatus: {
        asn: 30,
        military: 8,
        contract: 10,
      },
      byAcademicDegree: {
        bachelor: 4,
        master: 28,
        doctorate: 16,
      },
      topFaculties: [],
      topPrograms: [],
    },
    refreshedData: {
      total: 49,
      byEmploymentStatus: {
        asn: 31,
        military: 8,
        contract: 10,
      },
      byAcademicDegree: {
        bachelor: 4,
        master: 28,
        doctorate: 17,
      },
      topFaculties: [],
      topPrograms: [],
    },
  }),
  createHookCase({
    name: 'useGuestLecturerReport',
    useReport: useGuestLecturerReport,
    queryFn: getGuestLecturerReportQuery,
    queryKey: GUEST_LECTURER_REPORT_KEY,
    sampleData: {
      total: 14,
      byAcademicDegree: {
        bachelor: 2,
        master: 7,
        doctorate: 5,
      },
    },
    refreshedData: {
      total: 15,
      byAcademicDegree: {
        bachelor: 2,
        master: 8,
        doctorate: 5,
      },
    },
  }),
  createHookCase({
    name: 'useCourseReport',
    useReport: useCourseReport,
    queryFn: getCourseReportQuery,
    queryKey: COURSE_REPORT_KEY,
    sampleData: {
      totalCourses: 120,
      byCourseType: {
        mandatory: 90,
        elective: 30,
      },
      byDeliveryType: {
        theory: 85,
        labwork: 35,
      },
      topFaculties: [],
      topPrograms: [],
    },
    refreshedData: {
      totalCourses: 121,
      byCourseType: {
        mandatory: 91,
        elective: 30,
      },
      byDeliveryType: {
        theory: 86,
        labwork: 35,
      },
      topFaculties: [],
      topPrograms: [],
    },
  }),
]

describe('ReportsHook', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  describe.each(hookCases)(
    '$name',
    ({ useReport, queryFn, queryKey, sampleData, refreshedData }) => {
      it('should hydrate report from initialState without fetching', () => {
        const initialState: ActionState<null, any> = { data: sampleData }
        const { result } = renderHook(() => useReport(initialState))

        expect(result.current.report).toStrictEqual(sampleData)
        expect(result.current.error).toBeNull()
        expect(queryFn).not.toHaveBeenCalled()
      })

      it('should hydrate error from initialState without fetching', () => {
        const errorState = {
          error: {
            status: 500,
            ...internalError.error,
          },
        }
        const { result } = renderHook(() => useReport(errorState))

        expect(result.current.report).toBeNull()
        expect(result.current.error).toStrictEqual(errorState.error)
        expect(queryFn).not.toHaveBeenCalled()
      })

      it('should fetch report when initialState is omitted and store under its granular key', async () => {
        const { result } = renderHook(() => useReport())

        expect(queryFn).toHaveBeenCalledOnce()
        await waitFor(() => expect(result.current.report).toBeTruthy())
        expect(queryClient.getQueryData(queryKey)).toBeDefined()
      })

      it('should refetch on refresh(), clear previous error while loading, and invoke onResult', async () => {
        const initialError: ActionState<null, any> = {
          error: {
            status: 500,
            ...internalError.error,
          },
        }
        let resolveRefresh!: (v: ActionState<null, any>) => void
        vi.mocked(queryFn).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolveRefresh = r
            }),
        )

        const onResult = vi.fn()
        const { result } = renderHook(() =>
          useReport(initialError, { onResult }),
        )

        expect(result.current.error).toStrictEqual(initialError.error)
        onResult.mockClear()

        act(() => {
          result.current.refresh()
        })

        await waitFor(() => expect(result.current.isLoading).toBe(true))
        expect(result.current.error).toBeNull()

        const nextState = { data: refreshedData }
        act(() => {
          resolveRefresh(nextState)
        })

        await waitFor(() => expect(result.current.isLoading).toBe(false))
        expect(result.current.report).toStrictEqual(refreshedData)
        expect(result.current.error).toBeNull()
        expect(onResult).toHaveBeenCalledWith(nextState, {
          refresh: expect.any(Function),
        })
      })

      it('should set error when fetch fails', async () => {
        const failedResponse = {
          error: {
            status: 500,
            ...internalError.error,
          },
        }
        vi.mocked(queryFn).mockResolvedValueOnce(failedResponse)

        const { result } = renderHook(() => useReport())

        await waitFor(() =>
          expect(result.current.error).toStrictEqual(failedResponse.error),
        )
        expect(result.current.report).toBeNull()
      })
    },
  )

  describe('Granular Query Keys', () => {
    it('should expose hierarchical query keys under REPORTS_KEY', () => {
      expect(REPORTS_KEY).toStrictEqual(['reports'])
      expect(FACULTY_REPORT_KEY).toStrictEqual(['reports', 'faculties'])
      expect(PROGRAM_REPORT_KEY).toStrictEqual(['reports', 'programs'])
      expect(RANK_REPORT_KEY).toStrictEqual(['reports', 'ranks'])
      expect(FUNCTIONAL_TITLE_REPORT_KEY).toStrictEqual([
        'reports',
        'functional-titles',
      ])
      expect(INTERNAL_LECTURER_REPORT_KEY).toStrictEqual([
        'reports',
        'lecturers',
        'internal',
      ])
      expect(GUEST_LECTURER_REPORT_KEY).toStrictEqual([
        'reports',
        'lecturers',
        'guest',
      ])
      expect(COURSE_REPORT_KEY).toStrictEqual(['reports', 'courses'])
    })

    it('should invalidate only the targeted report when using a per-report key, and all reports when using REPORTS_KEY', async () => {
      renderHook(() => ({
        faculty: useFacultyReport(),
        program: useProgramReport(),
      }))

      await waitFor(() => {
        expect(getFacultyReportQuery).toHaveBeenCalledTimes(1)
        expect(getProgramReportQuery).toHaveBeenCalledTimes(1)
      })

      await act(async () => {
        await queryClient.invalidateQueries({ queryKey: FACULTY_REPORT_KEY })
      })

      await waitFor(() => {
        expect(getFacultyReportQuery).toHaveBeenCalledTimes(2)
      })
      expect(getProgramReportQuery).toHaveBeenCalledTimes(1)

      await act(async () => {
        await queryClient.invalidateQueries({ queryKey: REPORTS_KEY })
      })

      await waitFor(() => {
        expect(getFacultyReportQuery).toHaveBeenCalledTimes(3)
        expect(getProgramReportQuery).toHaveBeenCalledTimes(2)
      })
    })
  })
})
