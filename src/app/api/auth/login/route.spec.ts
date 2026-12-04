import { beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from './route'
import { setSession } from '@/lib/common/user-session'
import { getAuthResponse } from '../../../../../test/mock/http-response/auth.response'

const postMock = vi.hoisted(() => vi.fn())

vi.mock('axios', () => ({
  default: {
    post: postMock,
  },
}))

vi.mock('@/lib/common/user-session', () => ({
  setSession: vi.fn(),
}))

describe('POST /api/auth/login', () => {
  const requestUrl = 'http://localhost:3000/api/auth/login'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 400 without calling backend or setSession when request body is invalid JSON', async () => {
    const response = await POST(
      new Request(requestUrl, {
        method: 'POST',
        body: 'not-json',
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    expect(postMock).not.toHaveBeenCalled()
    expect(setSession).not.toHaveBeenCalled()
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      title: 'Form tidak valid',
      detail: 'Format request tidak valid.',
    })
  })

  it('should return 400 with field errors without calling backend or setSession when validation fails', async () => {
    const response = await POST(
      new Request(requestUrl, {
        method: 'POST',
        body: JSON.stringify({ email: 'invalid', password: '   ' }),
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    expect(postMock).not.toHaveBeenCalled()
    expect(setSession).not.toHaveBeenCalled()
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      title: 'Form tidak valid',
      detail: 'Periksa kembali email dan password Anda.',
      errors: {
        email: 'Email tidak valid',
        password: 'Wajib diisi',
      },
    })
  })

  it('should call backend login with trimmed password, save session, and return 200 { data: true } when backend returns 200', async () => {
    const mockAuth200 = getAuthResponse('/auth/login', 'POST', 200)!
    postMock.mockResolvedValueOnce({
      status: 200,
      data: {
        data: mockAuth200.data,
      },
    })

    const response = await POST(
      new Request(requestUrl, {
        method: 'POST',
        body: JSON.stringify({
          email: 'email@email.com',
          password: '  password  ',
        }),
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    expect(postMock).toHaveBeenCalledExactlyOnceWith(
      'http://localhost:8000/auth/login',
      {
        email: 'email@email.com',
        password: 'password',
      },
      {
        validateStatus: expect.any(Function),
      },
    )
    const config = postMock.mock.calls[0]?.[2] as {
      validateStatus?: (status: number) => boolean
    }
    expect(config?.validateStatus?.(500)).toBe(true)

    expect(setSession).toHaveBeenCalledExactlyOnceWith(mockAuth200.data)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ data: true })
  })

  it.each([401, 500])(
    'should not save session and should forward status and json body when backend returns %i',
    async (status) => {
      const errorBody =
        status === 401
          ? getAuthResponse('/auth/login', 'POST', 401)!.error
          : {
              title: 'Internal Server Error',
              detail: 'Something went wrong',
            }
      postMock.mockResolvedValueOnce({
        status,
        data: errorBody,
      })

      const response = await POST(
        new Request(requestUrl, {
          method: 'POST',
          body: JSON.stringify({
            email: 'email@email.com',
            password: 'password',
          }),
          headers: { 'Content-Type': 'application/json' },
        }),
      )

      expect(setSession).not.toHaveBeenCalled()
      expect(response.status).toBe(status)
      expect(await response.json()).toEqual(errorBody)
    },
  )
})
