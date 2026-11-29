import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import {
  CreateFunctionalTitleRequest,
  CreateFunctionalTitleSchema,
  UpdateFunctionalTitleRequest,
  UpdateFunctionalTitleSchema,
} from './functional-titles.schema'
import { FunctionalTitle } from './functional-titles.types'
import httpClient from '../common/http-client/http-client.browser'

export async function createFunctionalTitleAction(
  args: CreateFunctionalTitleRequest,
): Promise<ActionState<CreateFunctionalTitleRequest, FunctionalTitle>> {
  const logger = getLogger('createFunctionalTitleAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateFunctionalTitleSchema.safeParse({
    name: args.name,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start creating new functional title')
  const response = await httpClient.post<FunctionalTitle>(
    '/functional-titles',
    {
      json: data,
    },
  )

  if (response.error) {
    logger.debug('create functional title failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('functional title created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteFunctionalTitleAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteFunctionalTitleAction')

  logger.debug('start deleting a functional title', { id })
  const response = await httpClient.delete(`/functional-titles/${id}`, {})

  if (response?.error) {
    logger.debug('delete functional title failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete functional title success', { data: response.data })
  return {
    data: true,
  }
}

export async function updateFunctionalTitleAction(
  id: string,
  args: UpdateFunctionalTitleRequest,
): Promise<ActionState<UpdateFunctionalTitleRequest, FunctionalTitle>> {
  const logger = getLogger('updateFunctionalTitleAction')

  logger.debug('start parsing data', { id, args })
  const parsedResult = UpdateFunctionalTitleSchema.safeParse({
    name: args.name,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start updating functional title', { id })
  const response = await httpClient.put<FunctionalTitle>(
    `/functional-titles/${id}`,
    {
      json: data,
    },
  )

  if (response.error) {
    logger.debug('update functional title failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('functional title updated', { data: response.data })
  return {
    data: response.data,
  }
}
