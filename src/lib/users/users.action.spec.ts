import { describe, expect, it, vi } from 'vitest'
import {
  createUserAction,
  updateCurrentUserAction,
  updateUserAction,
} from './users.action'
import { getUserResponse } from '../../../test/mock/http-response/user.response'
import httpClient from '../common/http-client/http-client.browser'
import type {
  CreateUserRequest,
  UpdateCurrentUserRequest,
  UpdateUserRequest,
} from './users.schema'
import { Role } from './user.types'

vi.mock('../common/http-client/http-client.browser', () => ({
  default: {
    post: vi.fn().mockImplementation(() => {
      return getUserResponse('/auth/register', 'POST', 201)
    }),
    put: vi.fn().mockImplementation((endpoint: string) => {
      if (endpoint === '/users/me') {
        return getUserResponse('/users/me', 'PUT', 200)
      }
      return getUserResponse('/users/id', 'PUT', 200)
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

    it('should return error when /auth/register failed with 500', async () => {
      const response = getUserResponse('/auth/register', 'POST', 500)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createUserAction(createRequest)

      expect(result).toMatchObject({
        error: response.error,
      })
    })

    it('should return error when /auth/register failed with 409', async () => {
      const response = getUserResponse('/auth/register', 'POST', 409)
      vi.mocked(httpClient.post).mockImplementationOnce(async () => {
        return response
      })

      const result = await createUserAction(createRequest)

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return new user when /auth/register success', async () => {
      const result = await createUserAction(createRequest)

      expect(result).toMatchObject({
        data: getUserResponse('/auth/register', 'POST', 201).data,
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

      expect(httpClient.post).toHaveBeenCalledExactlyOnceWith(
        '/auth/register',
        {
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
        },
      )
    })
  })

  describe('updateUserAction', () => {
    const userId = '01a1f215-9db9-7ae9-a903-c67911854b7a'
    const updateRequest: UpdateUserRequest = {
      name: 'Admin Uni Updated',
      email: 'admin.updated@uni.com',
      roles: [{ role: Role.admin }],
    }

    it('should return errors when validation failed', async () => {
      const result = await updateUserAction(userId, {
        name: '',
        email: 'invalid-email',
        roles: [],
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
          email: 'Email tidak valid',
          roles: 'Minimal pilih 1 role',
        },
      })
      expect(httpClient.put).not.toHaveBeenCalled()
    })

    it('should return errors when admin-faculty role is missing facultyId', async () => {
      const result = await updateUserAction(userId, {
        ...updateRequest,
        roles: [{ role: Role.adminFaculty, facultyId: '' }],
      })

      expect(result).toMatchObject({
        errors: {
          roles: 'Wajib diisi',
        },
      })
      expect(httpClient.put).not.toHaveBeenCalled()
    })

    it('should return errors when admin-program role is missing programId', async () => {
      const result = await updateUserAction(userId, {
        ...updateRequest,
        roles: [{ role: Role.adminProgram, programId: null }],
      })

      expect(result).toMatchObject({
        errors: {
          roles: 'Wajib diisi',
        },
      })
      expect(httpClient.put).not.toHaveBeenCalled()
    })

    it('should return error when /users/:id failed with 404', async () => {
      const response = getUserResponse('/users/id', 'PUT', 404)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateUserAction(userId, updateRequest)

      expect(result).toMatchObject({
        error: { status: 404, ...response.error },
      })
    })

    it('should return error when /users/:id failed with 409', async () => {
      const response = getUserResponse('/users/id', 'PUT', 409)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateUserAction(userId, updateRequest)

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /users/:id failed with 500', async () => {
      const response = getUserResponse('/users/id', 'PUT', 500)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateUserAction(userId, updateRequest)

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return updated user when /users/:id success', async () => {
      const result = await updateUserAction(userId, updateRequest)

      expect(result).toMatchObject({
        data: getUserResponse('/users/id', 'PUT', 200).data,
      })
    })

    it('should call correct endpoint with normalized roles payload and without password', async () => {
      await updateUserAction(userId, {
        name: 'Multi Role',
        email: 'multi@uni.com',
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

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith(
        `/users/${userId}`,
        {
          json: {
            name: 'Multi Role',
            email: 'multi@uni.com',
            roles: [
              { role: Role.admin },
              { role: Role.adminFaculty, facultyId: 'faculty-1' },
              { role: Role.adminProgram, programId: 'program-1' },
            ],
          },
        },
      )
      const payload = vi.mocked(httpClient.put).mock.calls[0]?.[1]?.json
      expect(payload).not.toHaveProperty('password')
    })
  })

  describe('updateCurrentUserAction', () => {
    const updateCurrentRequest: UpdateCurrentUserRequest = {
      name: 'Admin Uni Updated',
      email: 'admin.updated@uni.com',
    }

    it('should return errors when validation failed', async () => {
      const result = await updateCurrentUserAction({
        name: '',
        email: 'invalid-email',
      })

      expect(result).toMatchObject({
        errors: {
          name: 'Wajib diisi',
          email: 'Email tidak valid',
        },
      })
      expect(httpClient.put).not.toHaveBeenCalled()
    })

    it('should return error when /users/me failed with 409', async () => {
      const response = getUserResponse('/users/me', 'PUT', 409)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateCurrentUserAction(updateCurrentRequest)

      expect(result).toMatchObject({
        error: { status: 409, ...response.error },
      })
    })

    it('should return error when /users/me failed with 500', async () => {
      const response = getUserResponse('/users/me', 'PUT', 500)
      vi.mocked(httpClient.put).mockImplementationOnce(async () => {
        return response
      })

      const result = await updateCurrentUserAction(updateCurrentRequest)

      expect(result).toMatchObject({
        error: { status: 500, ...response.error },
      })
    })

    it('should return updated user when /users/me success', async () => {
      const result = await updateCurrentUserAction(updateCurrentRequest)

      expect(result).toMatchObject({
        data: getUserResponse('/users/me', 'PUT', 200).data,
      })
    })

    it('should call /users/me with name and email only and without roles or password', async () => {
      await updateCurrentUserAction(updateCurrentRequest)

      expect(httpClient.put).toHaveBeenCalledExactlyOnceWith('/users/me', {
        json: {
          name: 'Admin Uni Updated',
          email: 'admin.updated@uni.com',
        },
      })
      const payload = vi.mocked(httpClient.put).mock.calls[0]?.[1]?.json
      expect(payload).not.toHaveProperty('roles')
      expect(payload).not.toHaveProperty('password')
    })
  })
})
