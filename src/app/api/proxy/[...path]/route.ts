import { getLogger } from '@/lib/common/logger'
import { getSessionData } from '@/lib/common/user-session'
import axios, { type AxiosRequestConfig } from 'axios'
import { NextResponse, type NextRequest } from 'next/server'

const backendApiUrl = process.env.BACKEND_API_URL ?? 'http://localhost:8000'

const FORWARDED_HEADERS = ['content-type', 'accept', 'accept-language'] as const

const axiosInstance = axios.create({ baseURL: backendApiUrl })

async function handler(
  req: NextRequest,
  ctx: RouteContext<'/api/proxy/[...path]'>,
) {
  const method = req.method
  const logger = getLogger(`ProxyRouteHandler.${method}`)

  const endpoint = (await ctx.params).path.join('/')
  const searchParams = req.nextUrl.searchParams

  logger.debug('start getting user session')
  const session = await getSessionData()
  logger.debug('user session obtained. prepare forwarded headers', { session })
  const headers: Record<string, string> = {}
  for (const header of FORWARDED_HEADERS) {
    const value = req.headers.get(header)
    if (value) {
      headers[header] = value
    }
  }
  if (session.accessToken) {
    logger.debug('headers prepared. attach auth header')
    headers['Authorization'] = `Bearer ${session.accessToken}`
  }

  // Read the body if the method supports one (GET/HEAD cannot have a body)
  logger.debug('auth header attached', { headers })
  let data: any = undefined
  if (req.body && req.method !== 'GET' && req.method !== 'HEAD') {
    logger.debug('request has body. clone it and get the array buffer')
    // Clone the request so the original stream isn't locked/consumed if reused
    data = await req.clone().arrayBuffer()
    logger.debug('body cloned and in array buffer format')
  }

  const queryString = searchParams.toString()
  const url = queryString ? `/${endpoint}?${queryString}` : `/${endpoint}`

  // Build the AxiosRequestConfig
  logger.debug('construct axios config')
  const config: AxiosRequestConfig = {
    url,
    method: req.method,
    headers,
    data,
    signal: req.signal,
    validateStatus: () => true,
  }
  logger.debug('axios config constructed', { config })

  logger.debug('start making request')
  const response = await axiosInstance.request(config)

  if (response.status === 204) {
    logger.debug('request finished. its delete, forward the undefined data')
    return new NextResponse(null, { status: response.status })
  }

  logger.debug('request finished. forward the response data', {
    data: response.data,
  })
  return NextResponse.json(response.data, { status: response.status })
}

export { handler as GET, handler as POST, handler as DELETE, handler as PUT }
