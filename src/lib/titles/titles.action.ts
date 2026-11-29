import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import {
  CreateTitleRequest,
  CreateTitleSchema,
  UpdateTitleRequest,
  UpdateTitleSchema,
} from './titles.schema'
import { Title } from './titles.types'
import httpClient from '../common/http-client/http-client.browser'

export async function createTitleAction(
  args: CreateTitleRequest,
): Promise<ActionState<CreateTitleRequest, Title>> {
  const logger = getLogger('createTitleAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateTitleSchema.safeParse({
    name: args.name,
    scope: args.scope,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start creating new title')
  const response = await httpClient.post<Title>('/titles', {
    json: data,
  })

  if (response.error) {
    logger.debug('create title failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('title created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteTitleAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteTitleAction')

  logger.debug('start deleting a title', { id })
  const response = await httpClient.delete(`/titles/${id}`, {})

  if (response?.error) {
    logger.debug('delete title failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete title success', { data: response.data })
  return {
    data: true,
  }
}

export async function updateTitleAction(
  id: string,
  args: UpdateTitleRequest,
): Promise<ActionState<UpdateTitleRequest, Title>> {
  const logger = getLogger('updateTitleAction')

  logger.debug('start parsing data', { id, args })
  const parsedResult = UpdateTitleSchema.safeParse({
    name: args.name,
    scope: args.scope,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start updating title', { id })
  const response = await httpClient.put<Title>(`/titles/${id}`, {
    json: data,
  })

  if (response.error) {
    logger.debug('update title failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('title updated', { data: response.data })
  return {
    data: response.data,
  }
}
