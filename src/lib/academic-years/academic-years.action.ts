import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import {
  CreateAcademicYearRequest,
  CreateAcademicYearSchema,
  UpdateAcademicYearRequest,
  UpdateAcademicYearSchema,
} from './academic-years.schema'
import { AcademicYear } from './academic-year.types'
import httpClient from '../common/http-client/http-client.browser'

export async function createAcademicYearAction(
  args: CreateAcademicYearRequest,
): Promise<ActionState<CreateAcademicYearRequest, AcademicYear>> {
  const logger = getLogger('createAcademicYearAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateAcademicYearSchema.safeParse({
    name: args.name,
    startDate: args.startDate,
    endDate: args.endDate,
    status: args.status,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start creating new academic year')
  const response = await httpClient.post<AcademicYear>('/academic-years', {
    json: data,
  })

  if (response.error) {
    logger.debug('create academic year failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('academic year created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteAcademicYearAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteAcademicYearAction')

  logger.debug('start deleting an academic year', { id })
  const response = await httpClient.delete(`/academic-years/${id}`, {})

  if (response?.error) {
    logger.debug('delete academic year failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete academic year success', { data: response.data })
  return {
    data: true,
  }
}

export async function updateAcademicYearAction(
  id: string,
  args: UpdateAcademicYearRequest,
): Promise<ActionState<UpdateAcademicYearRequest, AcademicYear>> {
  const logger = getLogger('updateAcademicYearAction')

  logger.debug('start parsing data', { id, args })
  const parsedResult = UpdateAcademicYearSchema.safeParse({
    name: args.name,
    startDate: args.startDate,
    endDate: args.endDate,
    status: args.status,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start updating academic year', { id })
  const response = await httpClient.put<AcademicYear>(`/academic-years/${id}`, {
    json: data,
  })

  if (response.error) {
    logger.debug('update academic year failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('academic year updated', { data: response.data })
  return {
    data: response.data,
  }
}
