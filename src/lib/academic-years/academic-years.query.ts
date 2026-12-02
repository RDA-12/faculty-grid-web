import type { HTTPClient } from '../common/http-client/common.http-client'
import { getLogger } from '../common/logger'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import type { AcademicYearsQueryParams } from './academic-years.schema'
import type { AcademicYear } from './academic-year.types'

export type GetAcademicYearsQueryResult = ActionState<
  null,
  PaginatedData<AcademicYear>
>

export async function getAcademicYearsQuery(
  httpClient: HTTPClient,
  params?: AcademicYearsQueryParams,
): Promise<GetAcademicYearsQueryResult> {
  const logger = getLogger('getAcademicYearsQuery')

  logger.debug('start get academic years', { params })
  const response = await httpClient.get<AcademicYear>(
    '/academic-years',
    {},
    params ?? {},
  )
  if (response.error) {
    logger.debug('get academic years failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get academic years success', { data: response.data })
  return {
    data: { data: response.data ?? [], pagination: response.pagination! },
  }
}

export type GetAcademicYearByIdQueryResult = ActionState<null, AcademicYear>

export async function getAcademicYearByIdQuery(
  httpClient: HTTPClient,
  id: string,
): Promise<GetAcademicYearByIdQueryResult> {
  const logger = getLogger('getAcademicYearByIdQuery')

  logger.debug('start get academic year by id', { id })
  const response = await httpClient.get<AcademicYear>(
    `/academic-years/${id}`,
    {},
  )
  if (response.error) {
    logger.debug('get academic year by id failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('get academic year by id success', { data: response.data })
  return {
    data: response.data,
  }
}
