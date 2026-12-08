import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import httpClient from '../common/http-client/http-client.browser'
import { EmploymentStatus } from '../utils'
import type { Staff } from './staff.types'
import {
  CreateStaffSchema,
  UpdateStaffSchema,
  type CreateStaffRequest,
  type UpdateStaffRequest,
} from './staff.schema'

function normalizeOptionalId(value: string | null): string | null {
  return value && value.trim().length > 0 ? value : null
}

function normalizeStaffPayload(data: CreateStaffRequest): CreateStaffRequest {
  return {
    ...data,
    facultyId: normalizeOptionalId(data.facultyId),
    programId: normalizeOptionalId(data.programId),
    rankId:
      data.employmentStatus === EmploymentStatus.contract ? null : data.rankId,
    functionalTitleId: normalizeOptionalId(data.functionalTitleId),
  }
}

export async function createStaffAction(
  args: CreateStaffRequest,
): Promise<ActionState<CreateStaffRequest, Staff>> {
  const logger = getLogger('createStaffAction')

  logger.debug('start parsing data', { args })
  const parsedResult = CreateStaffSchema.safeParse({
    name: args.name,
    displayName: args.displayName,
    facultyId: args.facultyId,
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
  const data = normalizeStaffPayload(parsedResult.data)

  logger.debug('start creating new staff')
  const response = await httpClient.post<Staff>('/staff', {
    json: data,
  })

  if (response.error) {
    logger.debug('create staff failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('staff created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function deleteStaffAction(
  id: string,
): Promise<ActionState<string, boolean>> {
  const logger = getLogger('deleteStaffAction')

  logger.debug('start deleting a staff', { id })
  const response = await httpClient.delete(`/staff/${id}`, {})

  if (response?.error) {
    logger.debug('delete staff failed', { error: response.error })
    return {
      error: {
        status: response.status,
        ...response.error,
      },
    }
  }
  logger.debug('delete staff success', { data: response.data })
  return {
    data: true,
  }
}

export async function updateStaffAction(
  id: string,
  args: UpdateStaffRequest,
): Promise<ActionState<UpdateStaffRequest, Staff>> {
  const logger = getLogger('updateStaffAction')

  logger.debug('start parsing data', { id, args })
  const parsedResult = UpdateStaffSchema.safeParse({
    name: args.name,
    displayName: args.displayName,
    facultyId: args.facultyId,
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
  const data = normalizeStaffPayload(parsedResult.data)

  logger.debug('start updating staff', { id })
  const response = await httpClient.put<Staff>(`/staff/${id}`, {
    json: data,
  })

  if (response.error) {
    logger.debug('update staff failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('staff updated', { data: response.data })
  return {
    data: response.data,
  }
}
