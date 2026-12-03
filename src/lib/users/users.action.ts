import 'client-only'
import { getLogger } from '../common/logger'
import { ActionState, parseZodError } from '../common/types'
import { CreateUserRequest, CreateUserSchema } from './users.schema'
import { Role, type User, type UserRole } from './user.types'
import httpClient from '../common/http-client/http-client.browser'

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
  const roles: UserRole[] = data.roles.map((r) => {
    if (r.role === Role.adminFaculty) {
      return { role: Role.adminFaculty, facultyId: r.facultyId }
    }
    if (r.role === Role.adminProgram) {
      return { role: Role.adminProgram, programId: r.programId }
    }
    return { role: Role.admin }
  })

  logger.debug('start creating new user')
  const response = await httpClient.post<User>('/users', {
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
