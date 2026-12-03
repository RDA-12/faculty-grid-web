import { getLogger } from '@/lib/common/logger'
import { clearSessionData, getSessionData } from '@/lib/common/user-session'
import axios from 'axios'
import { NextResponse } from 'next/server'

const backendApiUrl = process.env.BACKEND_API_URL ?? 'http://localhost:8000'

export async function GET(request: Request) {
  const logger = getLogger('LogoutRouteHandler')

  logger.debug('start get current user session')
  const session = await getSessionData()
  logger.debug('user session obtained', { session })

  if (!session.accessToken) {
    logger.debug('access token not found. clear session and redirect to login')
    await clearSessionData()
    return NextResponse.redirect(new URL('/login', request.url))
  }

  logger.debug('access token found. start logout to backend')
  const response = await axios.post(`${backendApiUrl}/auth/logout`, undefined, {
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
    },
    validateStatus: () => true,
  })
  logger.debug('logout finished', { status: response.status })

  if (response.status >= 200 && response.status < 300) {
    logger.debug('logout success. clear session and redirect to login')
    await clearSessionData()
    return NextResponse.redirect(new URL('/login', request.url))
  }

  logger.debug('logout failed. return json response', {
    status: response.status,
    data: response.data,
  })
  return NextResponse.json(response.data, { status: response.status })
}
