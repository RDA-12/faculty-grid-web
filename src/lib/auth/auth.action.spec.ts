import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loginAction, logoutAction, switchScopeAction } from './auth.action'
import type { DashboardScope } from '../common/dashboard-scope'

const postMock = vi.hoisted(() => vi.fn())
const getMock = vi.hoisted(() => vi.fn())
const putMock = vi.hoisted(() => vi.fn())

vi.mock('axios', () => ({
  default: {
    post: postMock,
    get: getMock,
    put: putMock,
  },
}))

describe('AuthAction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('loginAction', () => {
    it('should return validation errors without calling axios.post when email is invalid or password is empty', async () => {
      const result = await loginAction({
        email: 'invalid',
        password: '   ',
      })

      expect(postMock).not.toHaveBeenCalled()
      expect(result).toStrictEqual({
        errors: {
          email: 'Email tidak valid',
          password: 'Wajib diisi',
        },
      })
    })

    it('should call /api/auth/login with trimmed password and return data true when status is 200', async () => {
      postMock.mockResolvedValueOnce({
        status: 200,
        data: { data: true },
      })

      const result = await loginAction({
        email: 'email@email.com',
        password: '  password  ',
      })

      expect(postMock).toHaveBeenCalledExactlyOnceWith(
        '/api/auth/login',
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
      expect(result).toStrictEqual({ data: true })
    })

    it.each([401, 500])(
      'should return structured error when backend returns %i',
      async (status) => {
        const errorBody = {
          title: 'Login failed',
          detail: 'Invalid credentials',
        }
        postMock.mockResolvedValueOnce({
          status,
          data: errorBody,
        })

        const result = await loginAction({
          email: 'email@email.com',
          password: 'password',
        })

        expect(result).toStrictEqual({
          error: {
            status,
            ...errorBody,
          },
        })
      },
    )

    it('should return fallback Indonesian error when error response is not structured JSON', async () => {
      postMock.mockResolvedValueOnce({
        status: 500,
        data: '',
      })

      const result = await loginAction({
        email: 'email@email.com',
        password: 'password',
      })

      expect(result).toStrictEqual({
        error: {
          status: 500,
          title: 'Gagal masuk',
          detail: 'Terjadi kesalahan saat mencoba masuk.',
        },
      })
    })
  })

  describe('logoutAction', () => {
    it('should call /api/auth/logout and return data true when status is 200', async () => {
      getMock.mockResolvedValueOnce({
        status: 200,
        data: '<html>login</html>',
      })

      const result = await logoutAction()

      expect(getMock).toHaveBeenCalledExactlyOnceWith('/api/auth/logout', {
        validateStatus: expect.any(Function),
      })
      const config = getMock.mock.calls[0]?.[1] as {
        validateStatus?: (status: number) => boolean
      }
      expect(config?.validateStatus?.(500)).toBe(true)
      expect(result).toStrictEqual({ data: true })
    })

    it('should return data true when status is 204', async () => {
      getMock.mockResolvedValueOnce({
        status: 204,
        data: '',
      })

      const result = await logoutAction()

      expect(result).toStrictEqual({ data: true })
    })

    it.each([401, 500])(
      'should return structured error when backend returns %i',
      async (status) => {
        const errorBody = {
          title: 'Logout failed',
          detail: 'Cannot revoke token',
        }
        getMock.mockResolvedValueOnce({
          status,
          data: errorBody,
        })

        const result = await logoutAction()

        expect(result).toStrictEqual({
          error: {
            status,
            ...errorBody,
          },
        })
      },
    )

    it('should return fallback Indonesian error when error response is not structured JSON', async () => {
      getMock.mockResolvedValueOnce({
        status: 500,
        data: '',
      })

      const result = await logoutAction()

      expect(result).toStrictEqual({
        error: {
          status: 500,
          title: 'Gagal keluar',
          detail: 'Terjadi kesalahan saat mencoba keluar.',
        },
      })
    })
  })

  describe('switchScopeAction', () => {
    it('should return validation errors without calling axios.put when scope is invalid', async () => {
      const result = await switchScopeAction({
        type: 'faculty',
        facultyId: '   ',
      })

      expect(putMock).not.toHaveBeenCalled()
      expect(result).toStrictEqual({
        errors: {
          facultyId: 'Wajib diisi',
        },
      })
    })

    it('should call PUT /api/auth/scope and return scope data when status is 200', async () => {
      const scope: DashboardScope = { type: 'faculty', facultyId: 'fac-1' }
      putMock.mockResolvedValueOnce({
        status: 200,
        data: { data: scope },
      })

      const result = await switchScopeAction(scope)

      expect(putMock).toHaveBeenCalledExactlyOnceWith(
        '/api/auth/scope',
        scope,
        {
          validateStatus: expect.any(Function),
        },
      )
      expect(result).toStrictEqual({ data: scope })
    })

    it('should refresh token and retry once when /api/auth/scope returns 401', async () => {
      const scope: DashboardScope = { type: 'program', programId: 'prog-1' }
      putMock
        .mockResolvedValueOnce({
          status: 401,
          data: { title: 'Unauthorized', detail: 'Expired' },
        })
        .mockResolvedValueOnce({
          status: 200,
          data: { data: scope },
        })
      postMock.mockResolvedValueOnce({
        status: 200,
        data: { data: {} },
      })

      const result = await switchScopeAction(scope)

      expect(postMock).toHaveBeenCalledExactlyOnceWith(
        '/api/auth/refresh',
        undefined,
        {
          validateStatus: expect.any(Function),
        },
      )
      expect(putMock).toHaveBeenCalledTimes(2)
      expect(result).toStrictEqual({ data: scope })
    })

    it('should return 401 error without retrying when refresh token fails', async () => {
      const scope: DashboardScope = { type: 'university' }
      const errorBody = { title: 'Unauthorized', detail: 'Expired' }
      putMock.mockResolvedValueOnce({
        status: 401,
        data: errorBody,
      })
      postMock.mockResolvedValueOnce({
        status: 401,
        data: { title: 'Missing refresh token', detail: 'Not found' },
      })

      const result = await switchScopeAction(scope)

      expect(postMock).toHaveBeenCalledOnce()
      expect(putMock).toHaveBeenCalledOnce()
      expect(result).toStrictEqual({
        error: {
          status: 401,
          ...errorBody,
        },
      })
    })

    it('should return structured error when backend returns 403', async () => {
      const errorBody = {
        title: 'Akses ditolak',
        detail: 'Anda tidak memiliki akses.',
      }
      putMock.mockResolvedValueOnce({
        status: 403,
        data: errorBody,
      })

      const result = await switchScopeAction({ type: 'university' })

      expect(result).toStrictEqual({
        error: {
          status: 403,
          ...errorBody,
        },
      })
    })

    it('should return fallback Indonesian error when error response is not structured JSON', async () => {
      putMock.mockResolvedValueOnce({
        status: 500,
        data: '',
      })

      const result = await switchScopeAction({ type: 'university' })

      expect(result).toStrictEqual({
        error: {
          status: 500,
          title: 'Gagal mengganti ruang lingkup',
          detail: 'Terjadi kesalahan saat mengganti ruang lingkup.',
        },
      })
    })
  })
})
