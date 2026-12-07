import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { DELETE, GET, POST, PUT } from './route'
import { getSessionData } from '@/lib/common/user-session'

const requestMock = vi.hoisted(() => vi.fn())

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      request: requestMock,
    })),
  },
}))

vi.mock('@/lib/common/user-session', () => ({
  getSessionData: vi.fn(),
}))

function createContext(path: string[]): RouteContext<'/api/proxy/[...path]'> {
  return {
    params: Promise.resolve({ path }),
  } as RouteContext<'/api/proxy/[...path]'>
}

describe('/api/proxy/[...path]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should forward only allowlisted headers and Authorization while stripping host, forwarded, vercel, cookie, accept-encoding, and content-length headers', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'test-access-token',
    })
    requestMock.mockResolvedValueOnce({
      status: 200,
      data: { data: { id: '1' } },
    })

    const req = new NextRequest(
      'https://faculty-grid.ridwandwiadani.my.id/api/proxy/users/me',
      {
        method: 'GET',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json',
          'accept-language': 'id-ID,id;q=0.9',
          host: 'faculty-grid.ridwandwiadani.my.id',
          'x-forwarded-host': 'faculty-grid.ridwandwiadani.my.id',
          'x-vercel-id': 'sin1::12345',
          cookie: 'session=encrypted-cookie',
          'accept-encoding': 'gzip, deflate, br',
          'content-length': '0',
        },
      },
    )

    expect(req.headers.get('host')).toBe('faculty-grid.ridwandwiadani.my.id')
    expect(req.headers.get('cookie')).toBe('session=encrypted-cookie')

    const response = await GET(req, createContext(['users', 'me']))

    expect(requestMock).toHaveBeenCalledOnce()
    const config = requestMock.mock.calls[0]?.[0]
    expect(config).toMatchObject({
      url: '/users/me',
      method: 'GET',
      data: undefined,
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        'accept-language': 'id-ID,id;q=0.9',
        Authorization: 'Bearer test-access-token',
      },
    })
    expect(config.headers).not.toHaveProperty('host')
    expect(config.headers).not.toHaveProperty('x-forwarded-host')
    expect(config.headers).not.toHaveProperty('x-vercel-id')
    expect(config.headers).not.toHaveProperty('cookie')
    expect(config.headers).not.toHaveProperty('accept-encoding')
    expect(config.headers).not.toHaveProperty('content-length')
    expect(config.validateStatus(500)).toBe(true)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ data: { id: '1' } })
  })

  it('should omit Authorization header when session accessToken is missing', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({})
    requestMock.mockResolvedValueOnce({
      status: 401,
      data: { title: 'Unauthorized', detail: 'Token missing' },
    })

    const req = new NextRequest('http://localhost:3000/api/proxy/users/me', {
      method: 'GET',
      headers: {
        accept: 'application/json',
      },
    })

    const response = await GET(req, createContext(['users', 'me']))

    expect(requestMock).toHaveBeenCalledOnce()
    const config = requestMock.mock.calls[0]?.[0]
    expect(config.headers).toEqual({
      accept: 'application/json',
    })
    expect(config.headers).not.toHaveProperty('Authorization')
    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({
      title: 'Unauthorized',
      detail: 'Token missing',
    })
  })

  it('should omit trailing ? when query params are empty and forward query string when present', async () => {
    vi.mocked(getSessionData).mockResolvedValue({
      accessToken: 'test-access-token',
    })
    requestMock.mockResolvedValue({
      status: 200,
      data: { data: [] },
    })

    const reqWithoutParams = new NextRequest(
      'http://localhost:3000/api/proxy/faculties',
      { method: 'GET' },
    )
    await GET(reqWithoutParams, createContext(['faculties']))

    expect(requestMock.mock.calls[0]?.[0]).toMatchObject({
      url: '/faculties',
    })

    const reqWithParams = new NextRequest(
      'http://localhost:3000/api/proxy/faculties?page=2&search=abc',
      { method: 'GET' },
    )
    await GET(reqWithParams, createContext(['faculties']))

    expect(requestMock.mock.calls[1]?.[0]).toMatchObject({
      url: '/faculties?page=2&search=abc',
    })
  })

  it.each([
    { method: 'POST' as const, handler: POST, status: 201 },
    { method: 'PUT' as const, handler: PUT, status: 400 },
    { method: 'POST' as const, handler: POST, status: 500 },
  ])(
    'should forward ArrayBuffer body and content-type on $method and return backend status $status',
    async ({ method, handler, status }) => {
      vi.mocked(getSessionData).mockResolvedValueOnce({
        accessToken: 'test-access-token',
      })
      const payload = { name: 'Fakultas Teknik' }
      const responseBody =
        status < 300
          ? { data: { id: '1', ...payload } }
          : { title: 'Error', detail: 'Request failed' }
      requestMock.mockResolvedValueOnce({
        status,
        data: responseBody,
      })

      const req = new NextRequest('http://localhost:3000/api/proxy/faculties', {
        method,
        body: JSON.stringify(payload),
        headers: {
          'content-type': 'application/json',
          host: 'faculty-grid.ridwandwiadani.my.id',
        },
      })

      const response = await handler(req, createContext(['faculties']))

      expect(requestMock).toHaveBeenCalledOnce()
      const config = requestMock.mock.calls[0]?.[0]
      expect(config.method).toBe(method)
      expect(config.url).toBe('/faculties')
      expect(config.headers).toEqual({
        'content-type': 'application/json',
        Authorization: 'Bearer test-access-token',
      })
      expect(Object.prototype.toString.call(config.data)).toBe(
        '[object ArrayBuffer]',
      )
      expect(Buffer.from(config.data as ArrayBuffer).toString('utf-8')).toBe(
        JSON.stringify(payload),
      )

      expect(response.status).toBe(status)
      expect(await response.json()).toEqual(responseBody)
    },
  )

  it('should return 204 with empty body on DELETE when backend returns 204', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'test-access-token',
    })
    requestMock.mockResolvedValueOnce({
      status: 204,
      data: '',
    })

    const req = new NextRequest('http://localhost:3000/api/proxy/faculties/1', {
      method: 'DELETE',
    })

    const response = await DELETE(req, createContext(['faculties', '1']))

    expect(requestMock).toHaveBeenCalledOnce()
    expect(requestMock.mock.calls[0]?.[0]).toMatchObject({
      url: '/faculties/1',
      method: 'DELETE',
      data: undefined,
      headers: {
        Authorization: 'Bearer test-access-token',
      },
    })
    expect(response.status).toBe(204)
    expect(response.body).toBeNull()
  })
})
