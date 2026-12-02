import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { CoursesQueryParams } from './courses.schema'
import type { Course } from './course.types'

export type GetCoursesQueryResult = ActionState<null, PaginatedData<Course>>

export async function getCoursesQuery(
  httpClient: HTTPClient,
  params?: CoursesQueryParams,
): Promise<GetCoursesQueryResult> {
  const logger = getLogger('getCoursesQuery')

  logger.debug('start get courses', { params })
  const response = await httpClient.get<Course>('/courses', {}, params ?? {})
  if (response.error) {
    logger.debug('get courses failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get courses success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}

export type GetCourseByIdQueryResult = ActionState<null, Course>

export async function getCourseByIdQuery(
  httpClient: HTTPClient,
  id: string,
): Promise<GetCourseByIdQueryResult> {
  const logger = getLogger('getCourseByIdQuery')

  logger.debug('start get course by id', { id })
  const response = await httpClient.get<Course>(`/courses/${id}`, {})
  if (response.error) {
    logger.debug('get course by id failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get course by id success', { data: response.data })
  return {
    data: response.data,
  }
}
