import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { ActionState } from '../common/types'
import type {
  CourseReport,
  FacultyReport,
  FunctionalTitleReport,
  GuestLecturerReport,
  InternalLecturerReport,
  ProgramReport,
  RankReport,
} from './report.types'

async function getReportQuery<T>(
  httpClient: HTTPClient,
  endpoint: string,
  loggerName: string,
): Promise<ActionState<null, T>> {
  const logger = getLogger(loggerName)

  logger.debug(`start get ${endpoint}`)
  const response = await httpClient.get<T>(endpoint, {})
  if (response.error) {
    logger.debug(`get ${endpoint} failed`, { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug(`get ${endpoint} success`, { data: response.data })
  return {
    data: response.data,
  }
}

export type GetFacultyReportQueryResult = ActionState<null, FacultyReport>

export function getFacultyReportQuery(
  httpClient: HTTPClient,
): Promise<GetFacultyReportQueryResult> {
  return getReportQuery<FacultyReport>(
    httpClient,
    '/reports/faculties',
    'getFacultyReportQuery',
  )
}

export type GetProgramReportQueryResult = ActionState<null, ProgramReport>

export function getProgramReportQuery(
  httpClient: HTTPClient,
): Promise<GetProgramReportQueryResult> {
  return getReportQuery<ProgramReport>(
    httpClient,
    '/reports/programs',
    'getProgramReportQuery',
  )
}

export type GetRankReportQueryResult = ActionState<null, RankReport>

export function getRankReportQuery(
  httpClient: HTTPClient,
): Promise<GetRankReportQueryResult> {
  return getReportQuery<RankReport>(
    httpClient,
    '/reports/ranks',
    'getRankReportQuery',
  )
}

export type GetFunctionalTitleReportQueryResult = ActionState<
  null,
  FunctionalTitleReport
>

export function getFunctionalTitleReportQuery(
  httpClient: HTTPClient,
): Promise<GetFunctionalTitleReportQueryResult> {
  return getReportQuery<FunctionalTitleReport>(
    httpClient,
    '/reports/functional-titles',
    'getFunctionalTitleReportQuery',
  )
}

export type GetInternalLecturerReportQueryResult = ActionState<
  null,
  InternalLecturerReport
>

export function getInternalLecturerReportQuery(
  httpClient: HTTPClient,
): Promise<GetInternalLecturerReportQueryResult> {
  return getReportQuery<InternalLecturerReport>(
    httpClient,
    '/reports/lecturers/internal',
    'getInternalLecturerReportQuery',
  )
}

export type GetGuestLecturerReportQueryResult = ActionState<
  null,
  GuestLecturerReport
>

export function getGuestLecturerReportQuery(
  httpClient: HTTPClient,
): Promise<GetGuestLecturerReportQueryResult> {
  return getReportQuery<GuestLecturerReport>(
    httpClient,
    '/reports/lecturers/guest',
    'getGuestLecturerReportQuery',
  )
}

export type GetCourseReportQueryResult = ActionState<null, CourseReport>

export function getCourseReportQuery(
  httpClient: HTTPClient,
): Promise<GetCourseReportQueryResult> {
  return getReportQuery<CourseReport>(
    httpClient,
    '/reports/courses',
    'getCourseReportQuery',
  )
}
