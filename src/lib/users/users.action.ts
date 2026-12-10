import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import {
  CreateUserRequest,
  CreateUserSchema,
  UpdateCurrentUserRequest,
  UpdateCurrentUserSchema,
  UpdateUserRequest,
  UpdateUserSchema,
} from './users.schema'
import { Role, type User, type UserRole } from './user.types'
import httpClient from '../common/http-client/http-client.browser'

function normalizeUserRoles(roles: UpdateUserRequest['roles']): UserRole[] {
  return roles.map((r) => {
    if (r.role === Role.adminFaculty) {
      return { role: Role.adminFaculty, facultyId: r.facultyId }
    }
    if (r.role === Role.adminProgram) {
      return { role: Role.adminProgram, programId: r.programId }
    }
    return { role: Role.admin }
  })
}

export async function createUserAction(
  args: CreateUserRequest,
): Promise<ActionState<CreateUserRequest, User>> {
  const logger = getLogger('createUserAction')

  logger.debug('start parsing data', {
    name: args.name,
    email: args.email,
    roles: args.roles,
  })
  const parsedResult = CreateUserSchema.safeParse({
    name: args.name,
    email: args.email,
    password: args.password,
    roles: args.roles,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  const data = parsedResult.data
  const roles = normalizeUserRoles(data.roles)

  logger.debug('start creating new user')
  const response = await httpClient.post<User>('/auth/register', {
    json: {
      name: data.name,
      email: data.email,
      password: data.password,
      roles,
    },
  })

  if (response.error) {
    logger.debug('create user failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('user created', { data: response.data })
  return {
    data: response.data,
  }
}

export async function updateUserAction(
  id: string,
  args: UpdateUserRequest,
): Promise<ActionState<UpdateUserRequest, User>> {
  const logger = getLogger('updateUserAction')

  logger.debug('start parsing data', {
    id,
    name: args.name,
    email: args.email,
    roles: args.roles,
  })
  const parsedResult = UpdateUserSchema.safeParse({
    name: args.name,
    email: args.email,
    roles: args.roles,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  const data = parsedResult.data
  const roles = normalizeUserRoles(data.roles)

  logger.debug('start updating user', { id })
  const response = await httpClient.put<User>(`/users/${id}`, {
    json: {
      name: data.name,
      email: data.email,
      roles,
    },
  })

  if (response.error) {
    logger.debug('update user failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('user updated', { data: response.data })
  return {
    data: response.data,
  }
}

export async function updateCurrentUserAction(
  args: UpdateCurrentUserRequest,
): Promise<ActionState<UpdateCurrentUserRequest, User>> {
  const logger = getLogger('updateCurrentUserAction')

  logger.debug('start parsing data', {
    name: args.name,
    email: args.email,
  })
  const parsedResult = UpdateCurrentUserSchema.safeParse({
    name: args.name,
    email: args.email,
  })
  if (!parsedResult.success) {
    logger.debug('parse failed', { issues: parsedResult.error.issues })
    return parseZodError(parsedResult.error)
  }
  const data = parsedResult.data

  logger.debug('start updating current user')
  const response = await httpClient.put<User>('/users/me', {
    json: {
      name: data.name,
      email: data.email,
    },
  })

  if (response.error) {
    logger.debug('update current user failed', { error: response.error })
    return {
      error: { status: response.status, ...response.error },
    }
  }
  logger.debug('current user updated', { data: response.data })
  return {
    data: response.data,
  }
}
