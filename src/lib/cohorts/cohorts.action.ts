import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import httpClient from '../common/http-client/http-client.browser'
import type { Cohort } from './cohort.types'
import { CreateCohortSchema, type CreateCohortRequest } from './cohorts.schema'

export async function createCohortAction(
  args: CreateCohortRequest,
): Promise<ActionState<CreateCohortRequest, Cohort>> {
  const logger = getLogger('createCohortAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateCohortSchema.safeParse({
    name: args.name,
    entryYear: args.entryYear,
    status: args.status,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = parsedResult.data

  logger.debug('start creating new cohort')
  const response = await httpClient.post<Cohort>('/cohorts', {
    json: data,
  })

  if (response.error) {
    logger.debug('create cohort failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('cohort created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteCohortAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteCohortAction')

  logger.debug('start deleting a cohort', { id })
  const response = await httpClient.delete(`/cohorts/${id}`, {})

  if (response?.error) {
    logger.debug('delete cohort failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete cohort success', { data: response.data })
  return {
    data: true,
  }
}
