import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { CourseOfferingsQueryParams } from './course-offerings.schema'
import type { CourseOffering } from './course-offering.types'

export type GetCourseOfferingsQueryResult = ActionState<
  null,
  PaginatedData<CourseOffering>
>

export async function getCourseOfferingsQuery(
  httpClient: HTTPClient,
  params?: CourseOfferingsQueryParams,
): Promise<GetCourseOfferingsQueryResult> {
  const logger = getLogger('getCourseOfferingsQuery')

  logger.debug('start get course offerings', { params })
  const response = await httpClient.get<CourseOffering>(
    '/course-offerings',
    {},
    params ?? {},
  )
  if (response.error) {
    logger.debug('get course offerings failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get course offerings success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}
