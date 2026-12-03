import { describe, expect, it, vi } from 'vitest'
import { GET } from './route'
import { clearSessionData, getSessionData } from '@/lib/common/user-session'

const postMock = vi.hoisted(() => vi.fn())

vi.mock('axios', () => ({
  default: {
    post: postMock,
  },
}))

vi.mock('@/lib/common/user-session', () => ({
  getSessionData: vi.fn(),
  clearSessionData: vi.fn(),
}))

describe('GET /api/auth/logout', () => {
  const requestUrl = 'http://localhost:3000/api/auth/logout'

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

  it('should not clear session and should return json response when backend returns 401', async () => {
    const errorBody = {
      title: 'Unauthorized',
      detail: 'Invalid token',
    }
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'test-access-token',
      refreshToken: 'test-refresh-token',
    })
    postMock.mockResolvedValueOnce({
      status: 401,
      data: errorBody,
    })

    const response = await GET(new Request(requestUrl))

    expect(clearSessionData).not.toHaveBeenCalled()
    expect(response.status).toBe(401)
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
