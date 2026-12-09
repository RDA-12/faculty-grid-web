import axios, {
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { describe, expect, it, vi } from 'vitest'
import { createHttpClient } from './common.http-client'
import { attachRefreshInterceptor } from './http-client.browser'

function createAxiosResponse(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
): AxiosResponse {
  return {
    data,
    status,
    statusText: String(status),
    headers: {},
    config,
  }
}

function createTestClient(
  adapter: AxiosAdapter,
  refreshToken: () => Promise<AxiosResponse>,
) {
  const instance = axios.create({
    validateStatus: () => true,
    adapter,
  })
  attachRefreshInterceptor(instance, refreshToken)
  return createHttpClient(instance)
}

const unauthorizedBody = {
  status: 401,
  title: 'Unauthorized',
  detail: 'Token expired',
  errors: [],
}

describe('attachRefreshInterceptor', () => {
  it('should pass through non-401 responses without calling refresh', async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) => {
      if (config.url === '/error') {
        return createAxiosResponse(config, 500, {
          status: 500,
          title: 'Internal Server Error',
          detail: 'Something went wrong',
          errors: [],
        })
      }
      return createAxiosResponse(config, 200, {
        status: 200,
        data: { id: 'ok' },
      })
    })
    const refreshToken = vi.fn<() => Promise<AxiosResponse>>()
    const client = createTestClient(adapter, refreshToken)

    const okResult = await client.get('/ok', {})
    const errResult = await client.get('/error', {})

    expect(okResult).toStrictEqual({ status: 200, data: { id: 'ok' } })
    expect(errResult).toStrictEqual({
      status: 500,
      error: {
        status: 500,
        title: 'Internal Server Error',
        detail: 'Something went wrong',
        errors: [],
      },
    })
    expect(refreshToken).not.toHaveBeenCalled()
  })

  it('should refresh once and retry a single 401 request when refresh succeeds', async () => {
    const adapter = vi
      .fn<AxiosAdapter>()
      .mockImplementationOnce(async (config) =>
        createAxiosResponse(config, 401, unauthorizedBody),
      )
      .mockImplementationOnce(async (config) =>
        createAxiosResponse(config, 200, {
          status: 200,
          data: { id: '1' },
        }),
      )
    const refreshToken = vi
      .fn<() => Promise<AxiosResponse>>()
      .mockResolvedValue({ status: 200 } as AxiosResponse)
    const client = createTestClient(adapter, refreshToken)

    const result = await client.get('/faculties', {})

    expect(refreshToken).toHaveBeenCalledOnce()
    expect(adapter).toHaveBeenCalledTimes(2)
    expect(result).toStrictEqual({ status: 200, data: { id: '1' } })
  })

  it('should not refresh again if a retried request still returns 401', async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) =>
      createAxiosResponse(config, 401, unauthorizedBody),
    )
    const refreshToken = vi
      .fn<() => Promise<AxiosResponse>>()
      .mockResolvedValue({ status: 200 } as AxiosResponse)
    const client = createTestClient(adapter, refreshToken)

    const result = await client.get('/faculties', {})

    expect(refreshToken).toHaveBeenCalledOnce()
    expect(adapter).toHaveBeenCalledTimes(2)
    expect(result).toStrictEqual({
      status: 401,
      error: unauthorizedBody,
    })
  })

  it('should share a single in-flight refresh promise across concurrent 401 requests and retry all of them on success', async () => {
    const attempts: Record<string, number> = {}
    const adapter = vi.fn<AxiosAdapter>(async (config) => {
      const url = config.url ?? ''
      attempts[url] = (attempts[url] ?? 0) + 1
      if (attempts[url] === 1) {
        return createAxiosResponse(config, 401, unauthorizedBody)
      }
      return createAxiosResponse(config, 200, {
        status: 200,
        data: { id: url === '/faculties' ? 'faculties' : 'reports' },
      })
    })

    let resolveRefresh!: (res: AxiosResponse) => void
    const refreshToken = vi.fn<() => Promise<AxiosResponse>>(
      () =>
        new Promise((resolve) => {
          resolveRefresh = resolve
        }),
    )
    const client = createTestClient(adapter, refreshToken)

    const requestsPromise = Promise.all([
      client.get('/faculties', {}),
      client.get('/reports/faculties', {}),
    ])

    await vi.waitFor(() => {
      expect(adapter).toHaveBeenCalledTimes(2)
      expect(refreshToken).toHaveBeenCalledTimes(1)
    })

    // Ensure both response interceptors have entered while refresh is pending
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(refreshToken).toHaveBeenCalledTimes(1)

    resolveRefresh({ status: 200 } as AxiosResponse)

    const [facultiesResult, reportsResult] = await requestsPromise

    expect(refreshToken).toHaveBeenCalledTimes(1)
    expect(adapter).toHaveBeenCalledTimes(4)
    expect(facultiesResult).toStrictEqual({
      status: 200,
      data: { id: 'faculties' },
    })
    expect(reportsResult).toStrictEqual({
      status: 200,
      data: { id: 'reports' },
    })
  })

  it('should share a single in-flight refresh promise across concurrent 401 requests and return original 401 responses without retrying when refresh fails', async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) =>
      createAxiosResponse(config, 401, unauthorizedBody),
    )

    let resolveRefresh!: (res: AxiosResponse) => void
    const refreshToken = vi.fn<() => Promise<AxiosResponse>>(
      () =>
        new Promise((resolve) => {
          resolveRefresh = resolve
        }),
    )
    const client = createTestClient(adapter, refreshToken)

    const requestsPromise = Promise.all([
      client.get('/faculties', {}),
      client.get('/reports/faculties', {}),
    ])

    await vi.waitFor(() => {
      expect(adapter).toHaveBeenCalledTimes(2)
      expect(refreshToken).toHaveBeenCalledTimes(1)
    })

    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(refreshToken).toHaveBeenCalledTimes(1)

    resolveRefresh({ status: 401 } as AxiosResponse)

    const [facultiesResult, reportsResult] = await requestsPromise

    expect(refreshToken).toHaveBeenCalledTimes(1)
    expect(adapter).toHaveBeenCalledTimes(2)
    expect(facultiesResult).toStrictEqual({
      status: 401,
      error: unauthorizedBody,
    })
    expect(reportsResult).toStrictEqual({
      status: 401,
      error: unauthorizedBody,
    })
  })

  it('should handle a rejected refresh request gracefully, return original 401, and clear ongoingRefresh', async () => {
    const adapter = vi
      .fn<AxiosAdapter>()
      .mockImplementationOnce(async (config) =>
        createAxiosResponse(config, 401, unauthorizedBody),
      )
      .mockImplementationOnce(async (config) =>
        createAxiosResponse(config, 401, unauthorizedBody),
      )
      .mockImplementationOnce(async (config) =>
        createAxiosResponse(config, 200, {
          status: 200,
          data: { id: 'recovered' },
        }),
      )
    const refreshToken = vi
      .fn<() => Promise<AxiosResponse>>()
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ status: 200 } as AxiosResponse)
    const client = createTestClient(adapter, refreshToken)

    const firstResult = await client.get('/faculties', {})
    expect(firstResult).toStrictEqual({
      status: 401,
      error: unauthorizedBody,
    })
    expect(adapter).toHaveBeenCalledTimes(1)

    const secondResult = await client.get('/faculties', {})
    expect(secondResult).toStrictEqual({
      status: 200,
      data: { id: 'recovered' },
    })
    expect(refreshToken).toHaveBeenCalledTimes(2)
    expect(adapter).toHaveBeenCalledTimes(3)
  })

  it('should trigger a new refresh call for a subsequent 401 after a previous refresh completes', async () => {
    const adapter = vi
      .fn<AxiosAdapter>()
      .mockImplementationOnce(async (config) =>
        createAxiosResponse(config, 401, unauthorizedBody),
      )
      .mockImplementationOnce(async (config) =>
        createAxiosResponse(config, 200, {
          status: 200,
          data: { id: 'first' },
        }),
      )
      .mockImplementationOnce(async (config) =>
        createAxiosResponse(config, 401, unauthorizedBody),
      )
      .mockImplementationOnce(async (config) =>
        createAxiosResponse(config, 200, {
          status: 200,
          data: { id: 'second' },
        }),
      )
    const refreshToken = vi
      .fn<() => Promise<AxiosResponse>>()
      .mockResolvedValue({ status: 200 } as AxiosResponse)
    const client = createTestClient(adapter, refreshToken)

    const firstResult = await client.get('/faculties', {})
    const secondResult = await client.get('/programs', {})

    expect(firstResult).toStrictEqual({ status: 200, data: { id: 'first' } })
    expect(secondResult).toStrictEqual({ status: 200, data: { id: 'second' } })
    expect(refreshToken).toHaveBeenCalledTimes(2)
    expect(adapter).toHaveBeenCalledTimes(4)
  })
})
