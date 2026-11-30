import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import {
  CreateBuildingRequest,
  CreateBuildingSchema,
  UpdateBuildingRequest,
  UpdateBuildingSchema,
} from './buildings.schema'
import { Building } from './building.types'
import httpClient from '../common/http-client/http-client.browser'

export async function createBuildingAction(
  args: CreateBuildingRequest,
): Promise<ActionState<CreateBuildingRequest, Building>> {
  const logger = getLogger('createBuildingAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateBuildingSchema.safeParse({
    name: args.name,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start creating new building')
  const response = await httpClient.post<Building>('/buildings', {
    json: data,
  })

  if (response.error) {
    logger.debug('create building failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('building created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteBuildingAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteBuildingAction')

  logger.debug('start deleting a building', { id })
  const response = await httpClient.delete(`/buildings/${id}`, {})

  if (response?.error) {
    logger.debug('delete building failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete building success', { data: response.data })
  return {
    data: true,
  }
}

export async function updateBuildingAction(
  id: string,
  args: UpdateBuildingRequest,
): Promise<ActionState<UpdateBuildingRequest, Building>> {
  const logger = getLogger('updateBuildingAction')

  logger.debug('start parsing data', { id, args })
  const parsedResult = UpdateBuildingSchema.safeParse({
    name: args.name,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start updating building', { id })
  const response = await httpClient.put<Building>(`/buildings/${id}`, {
    json: data,
  })

  if (response.error) {
    logger.debug('update building failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('building updated', { data: response.data })
  return {
    data: response.data,
  }
}
