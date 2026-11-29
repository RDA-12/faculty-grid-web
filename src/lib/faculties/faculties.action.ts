import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import {
  CreateFacultyRequest,
  CreateFacultySchema,
  UpdateFacultyRequest,
  UpdateFacultySchema,
} from './faculties.schema'
import { Faculty } from './faculty.types'
import httpClient from '../common/http-client/http-client.browser'

export async function createFacultyAction(
  args: CreateFacultyRequest,
): Promise<ActionState<CreateFacultyRequest, Faculty>> {
  const logger = getLogger('createFacultyAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateFacultySchema.safeParse({
    name: args.name,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start creating new faculty')
  const response = await httpClient.post<Faculty>('/faculties', {
    json: data,
  })

  if (response.error) {
    logger.debug('create faculty failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('faculty created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteFacultyAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteFacultyAction')

  logger.debug('start deleting a faculty', { id })
  const response = await httpClient.delete(`/faculties/${id}`, {})

  if (response?.error) {
    logger.debug('delete faculty failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete faculty success', { data: response.data })
  return {
    data: true,
  }
}

export async function updateFacultyAction(
  id: string,
  args: UpdateFacultyRequest,
): Promise<ActionState<UpdateFacultyRequest, Faculty>> {
  const logger = getLogger('updateFacultyAction')

  logger.debug('start parsing data', { id, args })
  const parsedResult = UpdateFacultySchema.safeParse({
    name: args.name,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start updating faculty', { id })
  const response = await httpClient.put<Faculty>(`/faculties/${id}`, {
    json: data,
  })

  if (response.error) {
    logger.debug('update faculty failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('faculty updated', { data: response.data })
  return {
    data: response.data,
  }
}
