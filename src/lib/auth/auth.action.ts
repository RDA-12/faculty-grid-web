import 'client-only'

import axios from 'axios'
import {
  type DashboardScope,
  DashboardScopeSchema,
} from '../common/dashboard-scope'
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

function mapAuthError(
  status: number,
  responseData: unknown,
  fallbackTitle: string,
  fallbackDetail: string,
) {
  const body =
    typeof responseData === 'object' && responseData !== null
      ? (responseData as AuthErrorResponse)
      : undefined
  const title =
    typeof body?.title === 'string' && body.title ? body.title : fallbackTitle
  const detail =
    typeof body?.detail === 'string' && body.detail
      ? body.detail
      : fallbackDetail
  const errors = body?.errors

  return {
    status,
    title,
    detail,
    ...(errors !== undefined ? { errors } : {}),
  }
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

  const error = mapAuthError(
    response.status,
    response.data,
    'Gagal masuk',
    'Terjadi kesalahan saat mencoba masuk.',
  )

  logger.debug('login failed', {
    status: error.status,
    title: error.title,
    detail: error.detail,
  })
  return { error }
}

export async function logoutAction(): Promise<ActionState<null, boolean>> {
  const logger = getLogger('logoutAction')

  logger.debug('start logout')
  const response = await axios.post<
    AuthErrorResponse | { data?: boolean } | string
  >('/api/auth/logout', undefined, {
    validateStatus: () => true,
  })

  if (response.status >= 200 && response.status < 300) {
    logger.debug('logout success')
    return {
      data: true,
    }
  }

  const error = mapAuthError(
    response.status,
    response.data,
    'Gagal keluar',
    'Terjadi kesalahan saat mencoba keluar.',
  )

  logger.debug('logout failed', {
    status: error.status,
    title: error.title,
    detail: error.detail,
  })
  return { error }
}

export async function switchScopeAction(
  scope: DashboardScope,
): Promise<ActionState<DashboardScope, DashboardScope>> {
  const logger = getLogger('switchScopeAction')

  logger.debug('validate switch scope request')
  const parseResult = DashboardScopeSchema.safeParse(scope)
  if (!parseResult.success) {
    logger.debug('switch scope validation failed', {
      issues: parseResult.error.issues,
    })
    return parseZodError(parseResult.error)
  }

  logger.debug('start switching dashboard scope', { scope: parseResult.data })
  let response = await axios.put<
    AuthErrorResponse | { data?: DashboardScope } | string
  >('/api/auth/scope', parseResult.data, {
    validateStatus: () => true,
  })

  if (response.status === 401) {
    logger.debug('switch scope returned 401. try refresh token')
    const refreshResponse = await axios.post('/api/auth/refresh', undefined, {
      validateStatus: () => true,
    })
    if (refreshResponse.status === 200) {
      logger.debug('refresh token success. retry switch scope')
      response = await axios.put<
        AuthErrorResponse | { data?: DashboardScope } | string
      >('/api/auth/scope', parseResult.data, {
        validateStatus: () => true,
      })
    }
  }

  if (response.status >= 200 && response.status < 300) {
    const data =
      typeof response.data === 'object' &&
      response.data !== null &&
      'data' in response.data &&
      response.data.data
        ? response.data.data
        : parseResult.data
    logger.debug('switch scope success', { data })
    return { data }
  }

  const error = mapAuthError(
    response.status,
    response.data,
    'Gagal mengganti ruang lingkup',
    'Terjadi kesalahan saat mengganti ruang lingkup.',
  )
  logger.debug('switch scope failed', {
    status: error.status,
    title: error.title,
    detail: error.detail,
  })
  return { error }
}
