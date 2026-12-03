import 'client-only'

import axios from 'axios'
import { getLogger } from '../common/logger'
import type { ActionState, ResponseError } from '../common/types'

type LogoutErrorResponse = Partial<ResponseError> & {
  errors?: unknown
}

export async function logoutAction(): Promise<ActionState<null, boolean>> {
  const logger = getLogger('logoutAction')

  logger.debug('start logout')
  const response = await axios.get<LogoutErrorResponse | string>(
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
