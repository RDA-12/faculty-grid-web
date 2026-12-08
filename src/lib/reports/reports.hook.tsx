'use client'

import { useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import httpClient from '../common/http-client/http-client.browser'
import type { ActionState } from '../common/types'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type {
  CourseReport,
  FacultyReport,
  FunctionalTitleReport,
  GuestLecturerReport,
  InternalLecturerReport,
  ProgramReport,
  RankReport,
} from './report.types'
import {
  getCourseReportQuery,
  getFacultyReportQuery,
  getFunctionalTitleReportQuery,
  getGuestLecturerReportQuery,
  getInternalLecturerReportQuery,
  getProgramReportQuery,
  getRankReportQuery,
  type GetCourseReportQueryResult,
  type GetFacultyReportQueryResult,
  type GetFunctionalTitleReportQueryResult,
  type GetGuestLecturerReportQueryResult,
  type GetInternalLecturerReportQueryResult,
  type GetProgramReportQueryResult,
  type GetRankReportQueryResult,
} from './reports.query'

export const REPORTS_KEY = ['reports'] as const
export const FACULTY_REPORT_KEY = [...REPORTS_KEY, 'faculties'] as const
export const PROGRAM_REPORT_KEY = [...REPORTS_KEY, 'programs'] as const
export const RANK_REPORT_KEY = [...REPORTS_KEY, 'ranks'] as const
export const FUNCTIONAL_TITLE_REPORT_KEY = [
  ...REPORTS_KEY,
  'functional-titles',
] as const
export const INTERNAL_LECTURER_REPORT_KEY = [
  ...REPORTS_KEY,
  'lecturers',
  'internal',
] as const
export const GUEST_LECTURER_REPORT_KEY = [
  ...REPORTS_KEY,
  'lecturers',
  'guest',
] as const
export const COURSE_REPORT_KEY = [...REPORTS_KEY, 'courses'] as const

function useReportQuery<T>(
  queryKey: readonly string[],
  queryFn: () => Promise<ActionState<null, T>>,
  initialState?: ActionState<null, T>,
  options?: QueryHookOptions<T>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey,
    queryFn,
    initialData: initialState,
  })

  const refresh = useCallback(() => {
    void refetch()
  }, [refetch])

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    report: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useFacultyReport(
  initialState?: GetFacultyReportQueryResult,
  options?: QueryHookOptions<FacultyReport>,
) {
  return useReportQuery(
    FACULTY_REPORT_KEY,
    () => getFacultyReportQuery(httpClient),
    initialState,
    options,
  )
}

export function useProgramReport(
  initialState?: GetProgramReportQueryResult,
  options?: QueryHookOptions<ProgramReport>,
) {
  return useReportQuery(
    PROGRAM_REPORT_KEY,
    () => getProgramReportQuery(httpClient),
    initialState,
    options,
  )
}

export function useRankReport(
  initialState?: GetRankReportQueryResult,
  options?: QueryHookOptions<RankReport>,
) {
  return useReportQuery(
    RANK_REPORT_KEY,
    () => getRankReportQuery(httpClient),
    initialState,
    options,
  )
}

export function useFunctionalTitleReport(
  initialState?: GetFunctionalTitleReportQueryResult,
  options?: QueryHookOptions<FunctionalTitleReport>,
) {
  return useReportQuery(
    FUNCTIONAL_TITLE_REPORT_KEY,
    () => getFunctionalTitleReportQuery(httpClient),
    initialState,
    options,
  )
}

export function useInternalLecturerReport(
  initialState?: GetInternalLecturerReportQueryResult,
  options?: QueryHookOptions<InternalLecturerReport>,
) {
  return useReportQuery(
    INTERNAL_LECTURER_REPORT_KEY,
    () => getInternalLecturerReportQuery(httpClient),
    initialState,
    options,
  )
}

export function useGuestLecturerReport(
  initialState?: GetGuestLecturerReportQueryResult,
  options?: QueryHookOptions<GuestLecturerReport>,
) {
  return useReportQuery(
    GUEST_LECTURER_REPORT_KEY,
    () => getGuestLecturerReportQuery(httpClient),
    initialState,
    options,
  )
}

export function useCourseReport(
  initialState?: GetCourseReportQueryResult,
  options?: QueryHookOptions<CourseReport>,
) {
  return useReportQuery(
    COURSE_REPORT_KEY,
    () => getCourseReportQuery(httpClient),
    initialState,
    options,
  )
}
