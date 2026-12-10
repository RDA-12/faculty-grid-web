import { getLogger } from '@/lib/common/logger'
import {
  clearSessionData,
  getSessionData,
  setSession,
  type UserToken,
} from '@/lib/common/user-session'
import axios from 'axios'
import { NextResponse } from 'next/server'

const backendApiUrl = process.env.BACKEND_API_URL ?? 'http://localhost:8000'

type LogoutResult = { ok: true } | { ok: false; status: number; data: unknown }

async function performLogout(): Promise<LogoutResult> {
  const logger = getLogger('LogoutRouteHandler')

  logger.debug('start get current user session')
  const session = await getSessionData()
  logger.debug('user session obtained', { session })

  if (!session.accessToken) {
    logger.debug('access token not found. clear session')
    await clearSessionData()
    return { ok: true }
  }

  logger.debug('access token found. start logout to backend')
  let response = await axios.post<unknown>(
    `${backendApiUrl}/auth/logout`,
    undefined,
    {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
      validateStatus: () => true,
    },
  )
  logger.debug('logout finished', { status: response.status })

  if (response.status === 401 && session.refreshToken) {
    logger.debug('logout returned 401. start refresh token')
    const refreshResponse = await axios.post<{ data?: UserToken }>(
      `${backendApiUrl}/auth/refresh`,
      {
        refreshToken: session.refreshToken,
      },
      {
        validateStatus: () => true,
      },
    )
    logger.debug('refresh finished', { status: refreshResponse.status })

    if (
      refreshResponse.status === 200 &&
      refreshResponse.data?.data?.accessToken
    ) {
      logger.debug('refresh success. save new session and retry logout')
      await setSession(refreshResponse.data.data)
      response = await axios.post<unknown>(
        `${backendApiUrl}/auth/logout`,
        undefined,
        {
          headers: {
            Authorization: `Bearer ${refreshResponse.data.data.accessToken}`,
          },
          validateStatus: () => true,
        },
      )
      logger.debug('retried logout finished', { status: response.status })
    }
  }

  if (
    (response.status >= 200 && response.status < 300) ||
    response.status === 401
  ) {
    logger.debug('logout completed or unauthorized. clear session', {
      status: response.status,
    })
    await clearSessionData()
    return { ok: true }
  }

  logger.debug('logout failed. return error result', {
    status: response.status,
    data: response.data,
  })
  return { ok: false, status: response.status, data: response.data }
}

export async function GET(request: Request) {
  const result = await performLogout()
  if (result.ok) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  return NextResponse.json(result.data, { status: result.status })
}

export async function POST() {
  const result = await performLogout()
  if (result.ok) {
    return NextResponse.json({ data: true }, { status: 200 })
  }
  return NextResponse.json(result.data, { status: result.status })
}
