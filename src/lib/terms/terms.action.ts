import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import {
  CreateTermRequest,
  CreateTermSchema,
  UpdateTermRequest,
  UpdateTermSchema,
} from './terms.schema'
import { Term } from './term.types'
import httpClient from '../common/http-client/http-client.browser'

export async function createTermAction(
  args: CreateTermRequest,
): Promise<ActionState<CreateTermRequest, Term>> {
  const logger = getLogger('createTermAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateTermSchema.safeParse({
    academicYearId: args.academicYearId,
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

  logger.debug('start creating new term')
  const response = await httpClient.post<Term>('/terms', {
    json: data,
  })

  if (response.error) {
    logger.debug('create term failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('term created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteTermAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteTermAction')

  logger.debug('start deleting a term', { id })
  const response = await httpClient.delete(`/terms/${id}`, {})

  if (response?.error) {
    logger.debug('delete term failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete term success', { data: response.data })
  return {
    data: true,
  }
}

export async function updateTermAction(
  id: string,
  args: UpdateTermRequest,
): Promise<ActionState<UpdateTermRequest, Term>> {
  const logger = getLogger('updateTermAction')

  logger.debug('start parsing data', { id, args })
  const parsedResult = UpdateTermSchema.safeParse({
    academicYearId: args.academicYearId,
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

  logger.debug('start updating term', { id })
  const response = await httpClient.put<Term>(`/terms/${id}`, {
    json: data,
  })

  if (response.error) {
    logger.debug('update term failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('term updated', { data: response.data })
  return {
    data: response.data,
  }
}
