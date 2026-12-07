import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { CourseOfferingSchedule } from './course-offering-schedule.types'
import type { CourseOfferingSchedulesQueryParams } from './course-offering-schedules.schema'

export type GetCourseOfferingSchedulesQueryResult = ActionState<
  null,
  PaginatedData<CourseOfferingSchedule>
>

export async function getCourseOfferingSchedulesQuery(
  httpClient: HTTPClient,
  params?: CourseOfferingSchedulesQueryParams,
): Promise<GetCourseOfferingSchedulesQueryResult> {
  const logger = getLogger('getCourseOfferingSchedulesQuery')

  logger.debug('start get course offering schedules', { params })
  const response = await httpClient.get<CourseOfferingSchedule>(
    '/course-offering-schedules',
    {},
    params ?? {},
  )
  if (response.error) {
    logger.debug('get course offering schedules failed', {
      error: response.error,
    })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get course offering schedules success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}
