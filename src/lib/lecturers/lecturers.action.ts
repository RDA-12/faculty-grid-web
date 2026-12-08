import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import {
  CreateLecturerRequest,
  CreateLecturerSchema,
  UpdateLecturerRequest,
  UpdateLecturerSchema,
} from './lecturers.schema'
import { LecturerType, type Lecturer } from './lecturer.types'
import { EmploymentStatus } from '../utils'
import httpClient from '../common/http-client/http-client.browser'

function normalizeLecturerPayload(
  data: CreateLecturerRequest,
): CreateLecturerRequest {
  if (data.type === LecturerType.guest) {
    return {
      name: data.name,
      displayName: data.displayName,
      type: LecturerType.guest,
      programId: null,
      employmentStatus: null,
      rankId: null,
      functionalTitleId: null,
      academicDegree: data.academicDegree,
    }
  }

  return {
    ...data,
    rankId:
      data.employmentStatus === EmploymentStatus.contract ? null : data.rankId,
    functionalTitleId:
      data.functionalTitleId && data.functionalTitleId.trim().length > 0
        ? data.functionalTitleId
        : null,
  }
}

export async function createLecturerAction(
  args: CreateLecturerRequest,
): Promise<ActionState<CreateLecturerRequest, Lecturer>> {
  const logger = getLogger('createLecturerAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateLecturerSchema.safeParse({
    name: args.name,
    displayName: args.displayName,
    type: args.type,
    programId: args.programId,
    employmentStatus: args.employmentStatus,
    rankId: args.rankId,
    functionalTitleId: args.functionalTitleId,
    academicDegree: args.academicDegree,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = normalizeLecturerPayload(parsedResult.data)

  logger.debug('start creating new lecturer')
  const response = await httpClient.post<Lecturer>('/lecturers', {
    json: data,
  })

  if (response.error) {
    logger.debug('create lecturer failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('lecturer created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteLecturerAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteLecturerAction')

  logger.debug('start deleting a lecturer', { id })
  const response = await httpClient.delete(`/lecturers/${id}`, {})

  if (response?.error) {
    logger.debug('delete lecturer failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete lecturer success', { data: response.data })
  return {
    data: true,
  }
}

export async function updateLecturerAction(
  id: string,
  args: UpdateLecturerRequest,
): Promise<ActionState<UpdateLecturerRequest, Lecturer>> {
  const logger = getLogger('updateLecturerAction')

  logger.debug('start parsing data', { id, args })
  const parsedResult = UpdateLecturerSchema.safeParse({
    name: args.name,
    displayName: args.displayName,
    type: args.type,
    programId: args.programId,
    employmentStatus: args.employmentStatus,
    rankId: args.rankId,
    functionalTitleId: args.functionalTitleId,
    academicDegree: args.academicDegree,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  logger.debug('request parsed', { data: parsedResult.data })
  const data = normalizeLecturerPayload(parsedResult.data)

  logger.debug('start updating lecturer', { id })
  const response = await httpClient.put<Lecturer>(`/lecturers/${id}`, {
    json: data,
  })

  if (response.error) {
    logger.debug('update lecturer failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('lecturer updated', { data: response.data })
  return {
    data: response.data,
  }
}
