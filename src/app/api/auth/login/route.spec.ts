import { beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from './route'
import { setSession } from '@/lib/common/user-session'
import { Role } from '@/lib/users/user.types'
import {
  getAuthResponse,
  type LoginData,
} from '../../../../../test/mock/http-response/auth.response'
import { getUserResponse } from '../../../../../test/mock/http-response/user.response'
import type { HTTPResponse } from '@/lib/common/http-client/common.http-client'

const postMock = vi.hoisted(() => vi.fn())
const getMock = vi.hoisted(() => vi.fn())

vi.mock('axios', () => ({
  default: {
    post: postMock,
    get: getMock,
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
    expect(getMock).not.toHaveBeenCalled()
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
    expect(getMock).not.toHaveBeenCalled()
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

  it('should call backend login and /users/me, save session with first role scope, and return 200 { data: true }', async () => {
    const mockAuth200 = getAuthResponse(
      '/auth/login',
      'POST',
      200,
    )! as HTTPResponse<LoginData>
    const mockUser200 = getUserResponse('/users/me', 'GET', 200)!
    postMock.mockResolvedValueOnce({
      status: 200,
      data: {
        data: mockAuth200.data,
      },
    })
    getMock.mockResolvedValueOnce({
      status: 200,
      data: {
        data: mockUser200.data,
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

    expect(getMock).toHaveBeenCalledExactlyOnceWith(
      'http://localhost:8000/users/me',
      {
        headers: {
          Authorization: `Bearer ${mockAuth200.data!.accessToken}`,
        },
        validateStatus: expect.any(Function),
      },
    )

    expect(setSession).toHaveBeenCalledExactlyOnceWith(mockAuth200.data, {
      type: 'university',
    })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ data: true })
  })

  it('should pick the first faculty/program role as initial scope when user has non-university roles', async () => {
    const mockAuth200 = getAuthResponse('/auth/login', 'POST', 200)!
    postMock.mockResolvedValueOnce({
      status: 200,
      data: {
        data: mockAuth200.data,
      },
    })
    getMock.mockResolvedValueOnce({
      status: 200,
      data: {
        data: {
          id: 'u-1',
          name: 'Admin Fakultas',
          email: 'fakultas@uni.com',
          roles: [
            { role: Role.adminFaculty, facultyId: 'fac-1' },
            { role: Role.adminProgram, programId: 'prog-1' },
          ],
        },
      },
    })

    const response = await POST(
      new Request(requestUrl, {
        method: 'POST',
        body: JSON.stringify({
          email: 'fakultas@uni.com',
          password: 'password',
        }),
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    expect(setSession).toHaveBeenCalledExactlyOnceWith(mockAuth200.data, {
      type: 'faculty',
      facultyId: 'fac-1',
    })
    expect(response.status).toBe(200)
  })

  it('should save null scope when user has no roles', async () => {
    const mockAuth200 = getAuthResponse('/auth/login', 'POST', 200)!
    postMock.mockResolvedValueOnce({
      status: 200,
      data: {
        data: mockAuth200.data,
      },
    })
    getMock.mockResolvedValueOnce({
      status: 200,
      data: {
        data: {
          id: 'u-1',
          name: 'No Role User',
          email: 'norole@uni.com',
          roles: [],
        },
      },
    })

    const response = await POST(
      new Request(requestUrl, {
        method: 'POST',
        body: JSON.stringify({
          email: 'norole@uni.com',
          password: 'password',
        }),
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    expect(setSession).toHaveBeenCalledExactlyOnceWith(mockAuth200.data, null)
    expect(response.status).toBe(200)
  })

  it('should not save session and should forward /users/me error when /users/me fails', async () => {
    const mockAuth200 = getAuthResponse('/auth/login', 'POST', 200)!
    const errorBody = {
      title: 'Internal Server Error',
      detail: 'Failed to load user',
    }
    postMock.mockResolvedValueOnce({
      status: 200,
      data: {
        data: mockAuth200.data,
      },
    })
    getMock.mockResolvedValueOnce({
      status: 500,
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
    expect(response.status).toBe(500)
    expect(await response.json()).toEqual(errorBody)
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

      expect(getMock).not.toHaveBeenCalled()
      expect(setSession).not.toHaveBeenCalled()
      expect(response.status).toBe(status)
      expect(await response.json()).toEqual(errorBody)
    },
  )
})
