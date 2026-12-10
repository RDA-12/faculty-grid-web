import axios, {
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { describe, expect, it, vi } from 'vitest'
import type { SessionData } from '../user-session'
import { createHttpClient } from './common.http-client'
import { attachAuthInterceptor } from './http-client.server'

vi.mock('server-only', () => ({}))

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
  getSession: () => Promise<Partial<SessionData>>,
) {
  const instance = axios.create({
    validateStatus: () => true,
    adapter,
  })
  attachAuthInterceptor(instance, getSession)
  return createHttpClient(instance)
}

describe('attachAuthInterceptor', () => {
  it('should attach Bearer access token header across GET, POST, PUT, and DELETE requests when session has accessToken', async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) => {
      if (config.method === 'delete') {
        return createAxiosResponse(config, 204, undefined)
      }
      return createAxiosResponse(config, 200, {
        status: 200,
        data: { id: '1' },
      })
    })
    const getSession = vi
      .fn<() => Promise<Partial<SessionData>>>()
      .mockResolvedValue({ accessToken: 'test-access-token' })
    const client = createTestClient(adapter, getSession)

    await client.get('/faculties', {})
    await client.post('/faculties', { json: { name: 'Fakultas Teknik' } })
    await client.put('/faculties/1', { json: { name: 'Fakultas Sains' } })
    await client.delete('/faculties/1', {})

    expect(getSession).toHaveBeenCalledTimes(4)
    expect(adapter).toHaveBeenCalledTimes(4)
    for (const [config] of adapter.mock.calls) {
      expect(config.headers.get('Authorization')).toBe(
        'Bearer test-access-token',
      )
    }
  })

  it('should omit Authorization header when session accessToken is missing', async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) =>
      createAxiosResponse(config, 200, {
        status: 200,
        data: { id: '1' },
      }),
    )
    const getSession = vi
      .fn<() => Promise<Partial<SessionData>>>()
      .mockResolvedValue({})
    const client = createTestClient(adapter, getSession)

    await client.get('/users/me', {})

    expect(getSession).toHaveBeenCalledOnce()
    expect(adapter).toHaveBeenCalledOnce()
    const config = adapter.mock.calls[0]?.[0]
    expect(config?.headers.has('Authorization')).toBe(false)
  })

  it.each([
    { headerKey: 'Authorization', headerValue: 'Bearer explicit-token' },
    { headerKey: 'authorization', headerValue: 'Bearer lowercase-token' },
  ])(
    'should preserve explicit $headerKey header without calling getSession',
    async ({ headerKey, headerValue }) => {
      const adapter = vi.fn<AxiosAdapter>(async (config) =>
        createAxiosResponse(config, 200, {
          status: 200,
          data: { id: '1' },
        }),
      )
      const getSession = vi
        .fn<() => Promise<Partial<SessionData>>>()
        .mockResolvedValue({ accessToken: 'session-token' })
      const client = createTestClient(adapter, getSession)

      await client.get('/users/me', {
        headers: {
          [headerKey]: headerValue,
        },
      })

      expect(getSession).not.toHaveBeenCalled()
      expect(adapter).toHaveBeenCalledOnce()
      const config = adapter.mock.calls[0]?.[0]
      expect(config?.headers.get('Authorization')).toBe(headerValue)
    },
  )

  it('should read the session per request and use updated tokens on subsequent requests', async () => {
    const adapter = vi.fn<AxiosAdapter>(async (config) =>
      createAxiosResponse(config, 200, {
        status: 200,
        data: { id: '1' },
      }),
    )
    const getSession = vi
      .fn<() => Promise<Partial<SessionData>>>()
      .mockResolvedValueOnce({ accessToken: 'token-1' })
      .mockResolvedValueOnce({ accessToken: 'token-2' })
    const client = createTestClient(adapter, getSession)

    await client.get('/faculties', {})
    await client.get('/programs', {})

    expect(getSession).toHaveBeenCalledTimes(2)
    expect(adapter).toHaveBeenCalledTimes(2)
    expect(adapter.mock.calls[0]?.[0].headers.get('Authorization')).toBe(
      'Bearer token-1',
    )
    expect(adapter.mock.calls[1]?.[0].headers.get('Authorization')).toBe(
      'Bearer token-2',
    )
  })

  it('should return 401 responses directly without retrying or refreshing', async () => {
    const unauthorizedBody = {
      status: 401,
      title: 'Unauthorized',
      detail: 'Token expired',
      errors: [],
    }
    const adapter = vi.fn<AxiosAdapter>(async (config) =>
      createAxiosResponse(config, 401, unauthorizedBody),
    )
    const getSession = vi
      .fn<() => Promise<Partial<SessionData>>>()
      .mockResolvedValue({ accessToken: 'expired-token' })
    const client = createTestClient(adapter, getSession)

    const result = await client.get('/faculties', {})

    expect(getSession).toHaveBeenCalledOnce()
    expect(adapter).toHaveBeenCalledOnce()
    expect(adapter.mock.calls[0]?.[0].headers.get('Authorization')).toBe(
      'Bearer expired-token',
    )
    expect(result).toStrictEqual({
      status: 401,
      error: unauthorizedBody,
    })
  })
})
