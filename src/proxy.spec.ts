import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import proxy from './proxy'
import { getSessionData } from './lib/common/user-session'

vi.mock('./lib/common/user-session', () => ({
  getSessionData: vi.fn(),
}))

describe('proxy', () => {
  const baseUrl = 'http://localhost:3000'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  function makeReq(path: string) {
    return new NextRequest(`${baseUrl}${path}`)
  }

  describe('unauthenticated user', () => {
    beforeEach(() => {
      vi.mocked(getSessionData).mockResolvedValue({})
    })

    it('should redirect / and /dashboard and /unauthorized to /login', async () => {
      for (const path of [
        '/',
        '/dashboard',
        '/dashboard/faculties',
        '/unauthorized',
      ]) {
        const res = await proxy(makeReq(path))
        expect(res.status).toBe(307)
        expect(res.headers.get('location')).toBe(`${baseUrl}/login`)
      }
    })

    it('should allow /login', async () => {
      const res = await proxy(makeReq('/login'))
      expect(res.status).toBe(200)
    })
  })

  describe('authenticated user without scope', () => {
    beforeEach(() => {
      vi.mocked(getSessionData).mockResolvedValue({
        accessToken: 'token-1',
        refreshToken: 'refresh-1',
        scope: null,
      })
    })

    it('should redirect /, /login, and /dashboard* to /unauthorized', async () => {
      for (const path of ['/', '/login', '/dashboard', '/dashboard/programs']) {
        const res = await proxy(makeReq(path))
        expect(res.status).toBe(307)
        expect(res.headers.get('location')).toBe(`${baseUrl}/unauthorized`)
      }
    })

    it('should allow /unauthorized', async () => {
      const res = await proxy(makeReq('/unauthorized'))
      expect(res.status).toBe(200)
    })
  })

  describe('authenticated user with active scope', () => {
    it('should redirect /, /login, and /unauthorized to /dashboard', async () => {
      vi.mocked(getSessionData).mockResolvedValue({
        accessToken: 'token-1',
        refreshToken: 'refresh-1',
        scope: { type: 'university' },
      })

      for (const path of ['/', '/login', '/unauthorized']) {
        const res = await proxy(makeReq(path))
        expect(res.status).toBe(307)
        expect(res.headers.get('location')).toBe(`${baseUrl}/dashboard`)
      }
    })

    it('should allow university scope to access any dashboard route', async () => {
      vi.mocked(getSessionData).mockResolvedValue({
        accessToken: 'token-1',
        refreshToken: 'refresh-1',
        scope: { type: 'university' },
      })

      const res = await proxy(makeReq('/dashboard/faculties'))
      expect(res.status).toBe(200)
    })

    it('should redirect faculty scope away from disallowed routes and allow permitted ones', async () => {
      vi.mocked(getSessionData).mockResolvedValue({
        accessToken: 'token-1',
        refreshToken: 'refresh-1',
        scope: { type: 'faculty', facultyId: 'fac-1' },
      })

      const disallowedRes = await proxy(makeReq('/dashboard/faculties'))
      expect(disallowedRes.status).toBe(307)
      expect(disallowedRes.headers.get('location')).toBe(`${baseUrl}/dashboard`)

      const allowedRes = await proxy(makeReq('/dashboard/programs'))
      expect(allowedRes.status).toBe(200)

      const usersRes = await proxy(makeReq('/dashboard/users'))
      expect(usersRes.status).toBe(200)
    })

    it('should redirect program scope away from /dashboard/programs', async () => {
      vi.mocked(getSessionData).mockResolvedValue({
        accessToken: 'token-1',
        refreshToken: 'refresh-1',
        scope: { type: 'program', programId: 'prog-1' },
      })

      const disallowedRes = await proxy(makeReq('/dashboard/programs'))
      expect(disallowedRes.status).toBe(307)
      expect(disallowedRes.headers.get('location')).toBe(`${baseUrl}/dashboard`)

      const allowedRes = await proxy(makeReq('/dashboard/courses'))
      expect(allowedRes.status).toBe(200)
    })
  })
})
