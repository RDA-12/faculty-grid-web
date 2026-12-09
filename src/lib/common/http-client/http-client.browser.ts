import axios, { type AxiosInstance, type AxiosResponse } from 'axios'
import { createHttpClient, type RetryAxiosConfig } from './common.http-client'
import { getLogger } from '../logger'

const myUrl = process.env.NEXT_PUBLIC_SITE_URL
const proxyPrefix = myUrl + '/api/proxy'

export function attachRefreshInterceptor(
  axiosClient: AxiosInstance,
  refreshToken: () => Promise<AxiosResponse>,
) {
  let ongoingRefresh: Promise<AxiosResponse | null> | null = null

  function getOrStartRefresh(): Promise<AxiosResponse | null> {
    const logger = getLogger('Axios.browser.response.interceptor')
    if (!ongoingRefresh) {
      logger.debug('start get new token')
      ongoingRefresh = refreshToken()
        .catch((error: unknown) => {
          logger.debug('refresh token request threw error', { error })
          return null
        })
        .finally(() => {
          ongoingRefresh = null
        })
    } else {
      logger.debug('awaiting ongoing refresh token request')
    }
    return ongoingRefresh
  }

  axiosClient.interceptors.response.use(async (response) => {
    const logger = getLogger('Axios.browser.response.interceptor')

    if (response.status !== 401) return response

    const originalConfig: RetryAxiosConfig = response.config
    logger.debug('response failed with 401')
    if (originalConfig._retry) {
      logger.debug('request already retried. return the response')
      // Early return when the request already retried
      return response
    }

    logger.debug('try refresh the token')
    originalConfig._retry = true

    const refreshResponse = await getOrStartRefresh()
    if (!refreshResponse || refreshResponse.status !== 200) {
      logger.debug('refresh token failed. return original response', {
        refreshResponse,
      })
      return response
    }
    logger.debug('refresh token success. retry the request', {
      refreshResponse,
    })
    return axiosClient(originalConfig)
  })
}

const axiosClient = axios.create({
  baseURL: proxyPrefix,
  validateStatus: () => true,
  adapter: 'fetch',
})
const refreshAxios = axios.create({
  baseURL: myUrl,
  validateStatus: () => true,
})
attachRefreshInterceptor(axiosClient, () =>
  refreshAxios.post('/api/auth/refresh'),
)

/**
 * Focus primarily to make request to internal nextjs proxy route handlers
 */
const httpClient = createHttpClient(axiosClient)

export default httpClient
