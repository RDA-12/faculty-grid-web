import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PUT } from './route'
import { getSessionData, setSessionScope } from '@/lib/common/user-session'
import { Role } from '@/lib/users/user.types'

const getMock = vi.hoisted(() => vi.fn())

vi.mock('axios', () => ({
  default: {
    get: getMock,
  },
}))

vi.mock('@/lib/common/user-session', () => ({
  getSessionData: vi.fn(),
  setSessionScope: vi.fn(),
}))

describe('PUT /api/auth/scope', () => {
  const requestUrl = 'http://localhost:3000/api/auth/scope'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 401 when session has no accessToken', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({})

    const response = await PUT(
      new Request(requestUrl, {
        method: 'PUT',
        body: JSON.stringify({ type: 'university' }),
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    expect(getMock).not.toHaveBeenCalled()
    expect(setSessionScope).not.toHaveBeenCalled()
    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({
      title: 'Tidak terautentikasi',
      detail: 'Silakan login kembali.',
    })
  })

  it('should return 400 when body is invalid JSON', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'token-1',
    })

    const response = await PUT(
      new Request(requestUrl, {
        method: 'PUT',
        body: 'invalid-json',
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    expect(getMock).not.toHaveBeenCalled()
    expect(setSessionScope).not.toHaveBeenCalled()
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      title: 'Permintaan tidak valid',
      detail: 'Format request tidak valid.',
    })
  })

  it('should return 400 when scope schema validation fails', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'token-1',
    })

    const response = await PUT(
      new Request(requestUrl, {
        method: 'PUT',
        body: JSON.stringify({ type: 'faculty', facultyId: '   ' }),
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    expect(getMock).not.toHaveBeenCalled()
    expect(setSessionScope).not.toHaveBeenCalled()
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      title: 'Ruang lingkup tidak valid',
      detail: 'Periksa kembali ruang lingkup yang dipilih.',
      errors: {
        facultyId: 'Wajib diisi',
      },
    })
  })

  it('should forward backend /users/me error status and body', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'token-1',
    })
    const errorBody = {
      title: 'Unauthorized',
      detail: 'Token expired',
    }
    getMock.mockResolvedValueOnce({
      status: 401,
      data: errorBody,
    })

    const response = await PUT(
      new Request(requestUrl, {
        method: 'PUT',
        body: JSON.stringify({ type: 'university' }),
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    expect(setSessionScope).not.toHaveBeenCalled()
    expect(response.status).toBe(401)
    expect(await response.json()).toEqual(errorBody)
  })

  it('should return 403 when requested scope is not in user roles', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'token-1',
    })
    getMock.mockResolvedValueOnce({
      status: 200,
      data: {
        data: {
          id: 'u-1',
          name: 'Admin Fakultas',
          email: 'fac@uni.com',
          roles: [{ role: Role.adminFaculty, facultyId: 'fac-1' }],
        },
      },
    })

    const response = await PUT(
      new Request(requestUrl, {
        method: 'PUT',
        body: JSON.stringify({ type: 'university' }),
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    expect(setSessionScope).not.toHaveBeenCalled()
    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({
      title: 'Akses ditolak',
      detail: 'Anda tidak memiliki akses ke ruang lingkup yang dipilih.',
    })
  })

  it('should save session scope and return 200 when scope is allowed', async () => {
    vi.mocked(getSessionData).mockResolvedValueOnce({
      accessToken: 'token-1',
    })
    getMock.mockResolvedValueOnce({
      status: 200,
      data: {
        data: {
          id: 'u-1',
          name: 'Multi Role',
          email: 'multi@uni.com',
          roles: [
            { role: Role.admin },
            { role: Role.adminFaculty, facultyId: 'fac-1' },
          ],
        },
      },
    })

    const response = await PUT(
      new Request(requestUrl, {
        method: 'PUT',
        body: JSON.stringify({ type: 'faculty', facultyId: 'fac-1' }),
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    expect(getMock).toHaveBeenCalledExactlyOnceWith(
      'http://localhost:8000/users/me',
      {
        headers: {
          Authorization: 'Bearer token-1',
        },
        validateStatus: expect.any(Function),
      },
    )
    expect(setSessionScope).toHaveBeenCalledExactlyOnceWith({
      type: 'faculty',
      facultyId: 'fac-1',
    })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      data: { type: 'faculty', facultyId: 'fac-1' },
    })
  })
})
