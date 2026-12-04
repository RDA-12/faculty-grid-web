import 'client-only'

import axios from 'axios'
import { getLogger } from '../common/logger'
import {
  type ActionState,
  parseZodError,
  type ResponseError,
} from '../common/types'
import { type LoginRequest, LoginSchema } from './auth.schema'

type AuthErrorResponse = Partial<ResponseError> & {
  errors?: unknown
}

export async function loginAction(
  request: LoginRequest,
): Promise<ActionState<LoginRequest, boolean>> {
  const logger = getLogger('loginAction')

  logger.debug('validate login request')
  const parseResult = LoginSchema.safeParse(request)
  if (!parseResult.success) {
    logger.debug('login request validation failed', {
      issues: parseResult.error.issues,
    })
    return parseZodError(parseResult.error)
  }

  logger.debug('start logging in user')
  const response = await axios.post<
    AuthErrorResponse | { data?: boolean } | string
  >('/api/auth/login', parseResult.data, {
    validateStatus: () => true,
  })

  if (response.status >= 200 && response.status < 300) {
    logger.debug('login success')
    return {
      data: true,
    }
  }

  const body =
    typeof response.data === 'object' && response.data !== null
      ? (response.data as AuthErrorResponse)
      : undefined
  const title =
    typeof body?.title === 'string' && body.title ? body.title : 'Gagal masuk'
  const detail =
    typeof body?.detail === 'string' && body.detail
      ? body.detail
      : 'Terjadi kesalahan saat mencoba masuk.'
  const errors = body?.errors

  logger.debug('login failed', {
    status: response.status,
    title,
    detail,
  })
  return {
    error: {
      status: response.status,
      title,
      detail,
      ...(errors !== undefined ? { errors } : {}),
    },
  }
}

export async function logoutAction(): Promise<ActionState<null, boolean>> {
  const logger = getLogger('logoutAction')

  logger.debug('start logout')
  const response = await axios.get<AuthErrorResponse | string>(
    '/api/auth/logout',
    {
      validateStatus: () => true,
    },
  )

  if (response.status >= 200 && response.status < 300) {
    logger.debug('logout success')
    return {
      data: true,
    }
  }

  const body =
    typeof response.data === 'object' && response.data !== null
      ? response.data
      : undefined
  const title =
    typeof body?.title === 'string' && body.title ? body.title : 'Gagal keluar'
  const detail =
    typeof body?.detail === 'string' && body.detail
      ? body.detail
      : 'Terjadi kesalahan saat mencoba keluar.'
  const errors = body?.errors

  logger.debug('logout failed', {
    status: response.status,
    title,
    detail,
  })
  return {
    error: {
      status: response.status,
      title,
      detail,
      ...(errors !== undefined ? { errors } : {}),
    },
  }
}
