import { describe, expect, it, vi } from 'vitest'
import { createUserAction } from './users.action'
import { getUserResponse } from '../../../test/mock/http-response/user.response'
import httpClient from '../common/http-client/http-client.browser'
import type { CreateUserRequest } from './users.schema'
import { Role } from './user.types'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getUserResponse('/users', 'POST', 201)
    }),
  },
}))

describe('UsersAction', () => {
  describe('createUserAction', () => {
    const createRequest: CreateUserRequest = {
      name: 'Admin Uni',
      email: 'admin@uni.com',
      password: 'password123',
      roles: [{ role: Role.admin }],
    }

    it('should return errors when validation failed', async () => {
      const result = await createUserAction({
        name: '',
        email: 'invalid-email',
        password: '1234567',
        roles: [],
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
          email: 'Email tidak valid',
          password: 'Minimal 8 karakter',
          roles: 'Minimal pilih 1 role',
        },
      })
      expect(httpClient.post).not.toHaveBeenCalled()
    })

    it('should return errors when admin-faculty role is missing facultyId', async () => {
      const result = await createUserAction({
        ...createRequest,
        roles: [{ role: Role.adminFaculty, facultyId: '' }],
      })

      expect(result).toMatchObject({
        errors: {
          roles: 'Wajib diisi',
        },
      })
      expect(httpClient.post).not.toHaveBeenCalled()
    })

    it('should return errors when admin-program role is missing programId', async () => {
      const result = await createUserAction({
        ...createRequest,
        roles: [{ role: Role.adminProgram, programId: null }],
      })

      expect(result).toMatchObject({
        errors: {
          roles: 'Wajib diisi',
        },
      })
      expect(httpClient.post).not.toHaveBeenCalled()
    })

    it('should return error when /users failed with 500', async () => {
      const response = getUserResponse('/users', 'POST', 500)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createUserAction(createRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return error when /users failed with 409', async () => {
      const response = getUserResponse('/users', 'POST', 409)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createUserAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return new user when /users success', async () => {
      const result = await createUserAction(createRequest)

      expect(result).toMatchObject({
        data: getUserResponse('/users', 'POST', 201).data,
      })
    })

    it('should call correct endpoint with normalized roles payload', async () => {
      await createUserAction({
        name: 'Multi Role',
        email: 'multi@uni.com',
        password: 'password123',
        roles: [
          { role: Role.admin, facultyId: 'unused-f', programId: 'unused-p' },
          {
            role: Role.adminFaculty,
            facultyId: 'faculty-1',
            programId: 'unused-p',
          },
          {
            role: Role.adminProgram,
            facultyId: 'unused-f',
            programId: 'program-1',
          },
        ],
      })

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith('/users', {
        json: {
          name: 'Multi Role',
          email: 'multi@uni.com',
          password: 'password123',
          roles: [
            { role: Role.admin },
            { role: Role.adminFaculty, facultyId: 'faculty-1' },
            { role: Role.adminProgram, programId: 'program-1' },
          ],
        },
      })
    })
  })
})
