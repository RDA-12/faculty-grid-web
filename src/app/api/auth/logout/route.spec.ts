import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GET, POST } from './route'
import {
  clearSessionData,
  getSessionData,
  setSession,
} from '@/lib/common/user-session'

const postMock = vi.hoisted(() => vi.fn())

vi.mock('axios', () => ({
  default: {
    post: postMock,
  },
}))

vi.mock('@/lib/common/user-session', () => ({
  getSessionData: vi.fn(),
  clearSessionData: vi.fn(),
  setSession: vi.fn(),
}))

describe('GET /api/auth/logout', () => {
  const requestUrl = 'http://localhost:3000/api/auth/logout'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should clear session and redirect to /login without calling backend when accessToken is missing', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({})

    const response = await GET(new Request(requestUrl))

    expect(postMock).not.toHaveBeenCalled()
    expect(clearSessionData).toHaveBeenCalledOnce()
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost:3000/login')
  })

  it('should call backend logout with Bearer token, clear session, and redirect to /login when backend returns 200', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'test-access-token',
      refreshToken: 'test-refresh-token',
    })
    postMock.mockResolvedValueOnce({
      status: 200,
      data: {},
    })

    const response = await GET(new Request(requestUrl))

    expect(postMock).toHaveBeenCalledExactlyOnceWith(
      'http://localhost:8000/auth/logout',
      undefined,
      {
        headers: {
          Authorization: 'Bearer test-access-token',
        },
        validateStatus: expect.any(Function),
      },
    )
    const config = postMock.mock.calls[0]?.[2] as {
      validateStatus?: (status: number) => boolean
    }
    expect(config?.validateStatus?.(500)).toBe(true)

    expect(clearSessionData).toHaveBeenCalledOnce()
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost:3000/login')
  })

  it('should clear session and redirect to /login when backend returns 204', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'test-access-token',
      refreshToken: 'test-refresh-token',
    })
    postMock.mockResolvedValueOnce({
      status: 204,
      data: '',
    })

    const response = await GET(new Request(requestUrl))

    expect(clearSessionData).toHaveBeenCalledOnce()
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost:3000/login')
  })

  it('should refresh token, retry logout, clear session, and redirect to /login when backend returns 401 and refresh succeeds', async () => {
    const refreshedToken = {
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
      expiresIn: 3600,
    }
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'expired-access-token',
      refreshToken: 'test-refresh-token',
    })
    postMock
      .mockResolvedValueOnce({
        status: 401,
        data: { title: 'Unauthorized', detail: 'Token expired' },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: refreshedToken },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: {},
      })

    const response = await GET(new Request(requestUrl))

    expect(postMock).toHaveBeenNthCalledWith(
      1,
      'http://localhost:8000/auth/logout',
      undefined,
      {
        headers: {
          Authorization: 'Bearer expired-access-token',
        },
        validateStatus: expect.any(Function),
      },
    )
    expect(postMock).toHaveBeenNthCalledWith(
      2,
      'http://localhost:8000/auth/refresh',
      {
        refreshToken: 'test-refresh-token',
      },
      {
        validateStatus: expect.any(Function),
      },
    )
    expect(setSession).toHaveBeenCalledExactlyOnceWith(refreshedToken)
    expect(postMock).toHaveBeenNthCalledWith(
      3,
      'http://localhost:8000/auth/logout',
      undefined,
      {
        headers: {
          Authorization: 'Bearer new-access-token',
        },
        validateStatus: expect.any(Function),
      },
    )
    expect(clearSessionData).toHaveBeenCalledOnce()
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost:3000/login')
  })

  it('should skip refresh, clear session, and redirect to /login when backend returns 401 and refreshToken is missing', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'expired-access-token',
    })
    postMock.mockResolvedValueOnce({
      status: 401,
      data: { title: 'Unauthorized', detail: 'Invalid token' },
    })

    const response = await GET(new Request(requestUrl))

    expect(postMock).toHaveBeenCalledOnce()
    expect(setSession).not.toHaveBeenCalled()
    expect(clearSessionData).toHaveBeenCalledOnce()
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost:3000/login')
  })

  it('should clear session and redirect to /login without retrying logout when backend returns 401 and refresh fails', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'expired-access-token',
      refreshToken: 'expired-refresh-token',
    })
    postMock
      .mockResolvedValueOnce({
        status: 401,
        data: { title: 'Unauthorized', detail: 'Token expired' },
      })
      .mockResolvedValueOnce({
        status: 401,
        data: { title: 'Unauthorized', detail: 'Refresh token expired' },
      })

    const response = await GET(new Request(requestUrl))

    expect(postMock).toHaveBeenCalledTimes(2)
    expect(setSession).not.toHaveBeenCalled()
    expect(clearSessionData).toHaveBeenCalledOnce()
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost:3000/login')
  })

  it('should save refreshed session, clear session, and redirect to /login when retried logout still returns 401', async () => {
    const refreshedToken = {
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
      expiresIn: 3600,
    }
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'expired-access-token',
      refreshToken: 'test-refresh-token',
    })
    postMock
      .mockResolvedValueOnce({
        status: 401,
        data: { title: 'Unauthorized', detail: 'Token expired' },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: refreshedToken },
      })
      .mockResolvedValueOnce({
        status: 401,
        data: { title: 'Unauthorized', detail: 'Still unauthorized' },
      })

    const response = await GET(new Request(requestUrl))

    expect(postMock).toHaveBeenCalledTimes(3)
    expect(setSession).toHaveBeenCalledExactlyOnceWith(refreshedToken)
    expect(clearSessionData).toHaveBeenCalledOnce()
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost:3000/login')
  })

  it('should save refreshed session, not clear session, and return 500 json response when retried logout returns 500', async () => {
    const refreshedToken = {
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
      expiresIn: 3600,
    }
    const errorBody = {
      title: 'Internal Server Error',
      detail: 'Something went wrong',
    }
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'expired-access-token',
      refreshToken: 'test-refresh-token',
    })
    postMock
      .mockResolvedValueOnce({
        status: 401,
        data: { title: 'Unauthorized', detail: 'Token expired' },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: refreshedToken },
      })
      .mockResolvedValueOnce({
        status: 500,
        data: errorBody,
      })

    const response = await GET(new Request(requestUrl))

    expect(postMock).toHaveBeenCalledTimes(3)
    expect(setSession).toHaveBeenCalledExactlyOnceWith(refreshedToken)
    expect(clearSessionData).not.toHaveBeenCalled()
    expect(response.status).toBe(500)
    expect(await response.json()).toEqual(errorBody)
  })

  it('should not clear session and should return json response when backend returns 500', async () => {
    const errorBody = {
      title: 'Internal Server Error',
      detail: 'Something went wrong',
    }
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'test-access-token',
      refreshToken: 'test-refresh-token',
    })
    postMock.mockResolvedValueOnce({
      status: 500,
      data: errorBody,
    })

    const response = await GET(new Request(requestUrl))

    expect(clearSessionData).not.toHaveBeenCalled()
    expect(response.status).toBe(500)
    expect(await response.json()).toEqual(errorBody)
  })
})

describe('POST /api/auth/logout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should clear session and return 200 { data: true } without calling backend when accessToken is missing', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({})

    const response = await POST()

    expect(postMock).not.toHaveBeenCalled()
    expect(clearSessionData).toHaveBeenCalledOnce()
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ data: true })
  })

  it('should call backend logout with Bearer token, clear session, and return 200 { data: true } when backend returns 200', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'test-access-token',
      refreshToken: 'test-refresh-token',
    })
    postMock.mockResolvedValueOnce({
      status: 200,
      data: {},
    })

    const response = await POST()

    expect(postMock).toHaveBeenCalledExactlyOnceWith(
      'http://localhost:8000/auth/logout',
      undefined,
      {
        headers: {
          Authorization: 'Bearer test-access-token',
        },
        validateStatus: expect.any(Function),
      },
    )
    expect(clearSessionData).toHaveBeenCalledOnce()
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ data: true })
  })

  it('should refresh token, retry logout, clear session, and return 200 { data: true } when backend returns 401 and refresh succeeds', async () => {
    const refreshedToken = {
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
      expiresIn: 3600,
    }
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'expired-access-token',
      refreshToken: 'test-refresh-token',
    })
    postMock
      .mockResolvedValueOnce({
        status: 401,
        data: { title: 'Unauthorized', detail: 'Token expired' },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: refreshedToken },
      })
      .mockResolvedValueOnce({
        status: 204,
        data: '',
      })

    const response = await POST()

    expect(setSession).toHaveBeenCalledExactlyOnceWith(refreshedToken)
    expect(postMock).toHaveBeenCalledTimes(3)
    expect(clearSessionData).toHaveBeenCalledOnce()
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ data: true })
  })

  it('should clear session and return 200 { data: true } when backend returns 401 and refresh fails', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'expired-access-token',
      refreshToken: 'expired-refresh-token',
    })
    postMock
      .mockResolvedValueOnce({
        status: 401,
        data: { title: 'Unauthorized', detail: 'Token expired' },
      })
      .mockResolvedValueOnce({
        status: 401,
        data: { title: 'Unauthorized', detail: 'Refresh token expired' },
      })

    const response = await POST()

    expect(setSession).not.toHaveBeenCalled()
    expect(clearSessionData).toHaveBeenCalledOnce()
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ data: true })
  })

  it('should not clear session and should return json response when backend returns 500', async () => {
    const errorBody = {
      title: 'Internal Server Error',
      detail: 'Something went wrong',
    }
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'test-access-token',
      refreshToken: 'test-refresh-token',
    })
    postMock.mockResolvedValueOnce({
      status: 500,
      data: errorBody,
    })

    const response = await POST()

    expect(clearSessionData).not.toHaveBeenCalled()
    expect(response.status).toBe(500)
    expect(await response.json()).toEqual(errorBody)
  })
})
