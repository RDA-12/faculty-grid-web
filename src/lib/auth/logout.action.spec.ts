import { describe, expect, it, vi } from 'vitest'
import { logoutAction } from './logout.action'

const getMock = vi.hoisted(() => vi.fn())

vi.mock('axios', () => ({
  default: {
    get: getMock,
  },
}))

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
