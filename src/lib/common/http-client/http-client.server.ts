import 'server-only'
import { createHttpClient } from './common.http-client'
import axios, { type AxiosInstance } from 'axios'
import { getLogger } from '../logger'
import { getSessionData, type SessionData } from '../user-session'

const backendApiUrl = process.env.BACKEND_API_URL ?? 'http://localhost:8000'

export function attachAuthInterceptor(
  axiosClient: AxiosInstance,
  getSession: () => Promise<Partial<SessionData>>,
) {
  axiosClient.interceptors.request.use(async (config) => {
    const logger = getLogger('Axios.server.request.interceptor')
    // Doesn't intercept 401 request to refresh token since
    // its easier to always let client refreshing users token.
    //
    // It still can be used for server side fetching, with
    // rule: client always owns the data.
    //
    // So, if server side fetching is failed with 401, don't
    // pass it to client. Let client fetching it by themselves
    // since the 401 might be caused by expired token
    if (config.headers.has('Authorization')) {
      logger.debug('auth header already set. skip attaching session token')
      return config
    }

    logger.debug('start getting user session')
    const session = await getSession()
    if (session.accessToken) {
      logger.debug('session access token obtained. attach auth header')
      config.headers.set('Authorization', `Bearer ${session.accessToken}`)
    }
    return config
  })
}

const axiosClient = axios.create({
  baseURL: backendApiUrl,
  validateStatus: () => true,
  adapter: 'fetch',
})
attachAuthInterceptor(axiosClient, getSessionData)

/**
 * Focus primarily to make request to dedicated backend
 */
const httpClient = createHttpClient(axiosClient)

export default httpClient
