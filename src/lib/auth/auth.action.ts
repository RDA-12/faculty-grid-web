import 'client-only'

import axios from 'axios'
import { getLogger } from '../common/logger'
import {
  type ActionState,
  parseZodError,
  type ResponseError,
} from '../common/types'
import { type LoginRequest, LoginSchema } from './auth.schema'

type LoginErrorResponse = Partial<ResponseError> & {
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
    LoginErrorResponse | { data?: boolean } | string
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
      ? (response.data as LoginErrorResponse)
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
