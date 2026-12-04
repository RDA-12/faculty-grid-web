import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useCreateUser,
  useCurrentUser,
  useUpdateCurrentUser,
  useUpdateUser,
  useUsers,
} from './users.hook'
import { Role, type User } from './user.types'
import { act, waitFor } from '@testing-library/react'
import { internalError } from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'
import {
  createUserAction,
  updateCurrentUserAction,
  updateUserAction,
} from './users.action'
import {
  getCurrentUserQuery,
  getUsersQuery,
  type GetCurrentUserQueryResult,
  type GetUsersQueryResult,
} from './users.query'
import type {
  CreateUserRequest,
  UpdateCurrentUserRequest,
  UpdateUserRequest,
} from './users.schema'
import type { ActionState } from '../common/types'
import type { PaginatedData } from '../common/pagination'
import { queryClient } from '../common/query-client'

vi.mock('./users.query', () => ({
  getUsersQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'id',
          name: 'Admin Uni',
          email: 'admin@uni.com',
          roles: [{ role: 'admin' }],
        },
      ],
      pagination: {
        total: 1,
        page: 1,
        pageSize: 10,
      },
    },
  }),
  getCurrentUserQuery: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Admin Uni',
      email: 'admin@uni.com',
      roles: [{ role: 'admin' }],
    },
  }),
}))

vi.mock('./users.action', () => ({
  createUserAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Admin Uni',
      email: 'admin@uni.com',
      roles: [{ role: 'admin' }],
    },
  }),
  updateUserAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Admin Uni Updated',
      email: 'admin.updated@uni.com',
      roles: [{ role: 'admin' }],
    },
  }),
  updateCurrentUserAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Admin Uni Updated',
      email: 'admin.updated@uni.com',
      roles: [{ role: 'admin' }],
    },
  }),
}))

describe('UsersHook', () => {
  const users: PaginatedData<User> = {
    data: [
      {
        id: 'id',
        name: 'Admin Uni',
        email: 'admin@uni.com',
        roles: [{ role: Role.admin }],
      },
    ],
    pagination: {
      total: 1,
      page: 1,
      pageSize: 10,
    },
  }
  const createRequest: CreateUserRequest = {
    name: 'Admin Uni',
    email: 'admin@uni.com',
    password: 'password123',
    roles: [{ role: Role.admin }],
  }
  const updateRequest: UpdateUserRequest = {
    name: 'Admin Uni Updated',
    email: 'admin.updated@uni.com',
    roles: [{ role: Role.admin }],
  }
  const updateCurrentRequest: UpdateCurrentUserRequest = {
    name: 'Admin Uni Updated',
    email: 'admin.updated@uni.com',
  }

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  describe('useUsers', () => {
    it('should have users set when initialState have it and not run getUsersQuery', () => {
      const { result } = renderHook(() => useUsers({ data: users }))

      expect(result.current.users).toStrictEqual(users)
      expect(getUsersQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState have it and not run getUsersQuery', async () => {
      const { result } = renderHook(() =>
        useUsers({
          error: {
            status: 500,
            ...internalError.error,
          },
        }),
      )

      expect(result.current.error).toStrictEqual({
        status: 500,
        ...internalError.error,
      })
      expect(getUsersQuery).not.toHaveBeenCalled()
    })

    it('should run getUsersQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useUsers())

      expect(getUsersQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.users).toBeTruthy())
    })

    it('should run getUsersQuery when initialState is empty with correct params', async () => {
      const { result } = renderHook(() =>
        useUsers(undefined, { search: 'admin', role: Role.admin }),
      )

      expect(getUsersQuery).toHaveBeenCalledExactlyOnceWith(expect.anything(), {
        search: 'admin',
        role: Role.admin,
      })
      await waitFor(() => expect(result.current.users).toBeTruthy())
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve!: (v: GetUsersQueryResult) => void
        vi.mocked(getUsersQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useUsers({
            error: { status: 500, ...internalError.error },
          }),
        )

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: users })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getUsersQuery once', async () => {
        const { result } = renderHook(() => useUsers())
        await waitFor(() => expect(result.current.users).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(getUsersQuery).toHaveBeenCalledTimes(2))
      })

      it('should set error when getUsersQuery failed', async () => {
        vi.mocked(getUsersQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useUsers())

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() =>
          expect(result.current.error).toStrictEqual({
            ...internalError.error,
            status: 500,
          }),
        )
      })
    })

    describe('onResult', () => {
      it('should invoke onResult with initialState error and after fetch', async () => {
        const onResultInitial = vi.fn()
        renderHook(() =>
          useUsers(
            { error: { status: 401, ...internalError.error } },
            undefined,
            { onResult: onResultInitial },
          ),
        )

        expect(onResultInitial).toHaveBeenCalledExactlyOnceWith(
          { error: { status: 401, ...internalError.error } },
          { refresh: expect.any(Function) },
        )

        const onResultFetched = vi.fn()
        renderHook(() =>
          useUsers(undefined, undefined, {
            onResult: onResultFetched,
          }),
        )

        await waitFor(() =>
          expect(onResultFetched).toHaveBeenCalledExactlyOnceWith(
            { data: users },
            { refresh: expect.any(Function) },
          ),
        )
      })
    })
  })

  describe('useCreateUser', () => {
    it('should calls createUserAction once', async () => {
      const { result } = renderHook(() => useCreateUser())

      result.current.createUser(createRequest)

      await waitFor(() =>
        expect(createUserAction).toHaveBeenCalledExactlyOnceWith(createRequest),
      )
    })

    it('should calls onSettled when success', async () => {
      const expectedData: ActionState<CreateUserRequest, User> = {
        data: {
          id: 'id',
          name: createRequest.name,
          email: createRequest.email,
          roles: createRequest.roles.map((r) => ({ role: r.role })),
        },
      }
      vi.mocked(createUserAction).mockResolvedValueOnce(expectedData)
      const onSettled = vi.fn()
      const { result } = renderHook(() => useCreateUser(onSettled))

      result.current.createUser(createRequest)

      await waitFor(() =>
        expect(onSettled).toHaveBeenCalledExactlyOnceWith(
          createRequest,
          expectedData,
        ),
      )
    })

    it('should calls onSettled when failed', async () => {
      const expectedData: ActionState<CreateUserRequest, User> = {
        error: { status: 500, ...internalError.error },
      }
      vi.mocked(createUserAction).mockResolvedValueOnce(expectedData)
      const onSettled = vi.fn()
      const { result } = renderHook(() => useCreateUser(onSettled))

      result.current.createUser(createRequest)

      await waitFor(() =>
        expect(onSettled).toHaveBeenCalledExactlyOnceWith(
          createRequest,
          expectedData,
        ),
      )
    })

    it('should set pendingCreation while createUserAction is pending', async () => {
      let resolve!: (v: ActionState<CreateUserRequest, User>) => void
      vi.mocked(createUserAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useCreateUser())

      result.current.createUser(createRequest)

      await waitFor(() =>
        expect(result.current.pendingCreation).toStrictEqual([createRequest]),
      )

      await act(async () => {
        resolve({
          data: {
            id: 'id',
            name: createRequest.name,
            email: createRequest.email,
            roles: [{ role: Role.admin }],
          },
        })
      })

      await waitFor(() =>
        expect(result.current.pendingCreation).toStrictEqual([]),
      )
    })

    it('should invalidate users query cache on success', async () => {
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useCreateUser())

      result.current.createUser(createRequest)

      await waitFor(() =>
        expect(invalidateSpy).toHaveBeenCalledWith({
          queryKey: ['users'],
        }),
      )
    })
  })

  describe('useCurrentUser', () => {
    const currentUser: User = {
      id: 'id',
      name: 'Admin Uni',
      email: 'admin@uni.com',
      roles: [{ role: Role.admin }],
    }

    it('should have user set when initialState has it and not run getCurrentUserQuery', () => {
      const { result } = renderHook(() => useCurrentUser({ data: currentUser }))

      expect(result.current.user).toStrictEqual(currentUser)
      expect(getCurrentUserQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState has it and not run getCurrentUserQuery', () => {
      const { result } = renderHook(() =>
        useCurrentUser({
          error: {
            status: 500,
            ...internalError.error,
          },
        }),
      )

      expect(result.current.error).toStrictEqual({
        status: 500,
        ...internalError.error,
      })
      expect(getCurrentUserQuery).not.toHaveBeenCalled()
    })

    it('should run getCurrentUserQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useCurrentUser())

      expect(getCurrentUserQuery).toHaveBeenCalledOnce()
      await waitFor(() =>
        expect(result.current.user).toStrictEqual(currentUser),
      )
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve!: (v: GetCurrentUserQueryResult) => void
        vi.mocked(getCurrentUserQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useCurrentUser({
            error: { status: 500, ...internalError.error },
          }),
        )

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: currentUser })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getCurrentUserQuery again on refresh', async () => {
        const { result } = renderHook(() => useCurrentUser())
        await waitFor(() => expect(result.current.user).toBeTruthy())

        result.current.refresh()

        await waitFor(() =>
          expect(getCurrentUserQuery).toHaveBeenCalledTimes(2),
        )
      })

      it('should set error when getCurrentUserQuery failed', async () => {
        vi.mocked(getCurrentUserQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useCurrentUser())

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() =>
          expect(result.current.error).toStrictEqual({
            ...internalError.error,
            status: 500,
          }),
        )
      })
    })

    describe('onResult', () => {
      it('should invoke onResult with initialState error and after fetch', async () => {
        const onResultInitial = vi.fn()
        renderHook(() =>
          useCurrentUser(
            { error: { status: 401, ...internalError.error } },
            { onResult: onResultInitial },
          ),
        )

        expect(onResultInitial).toHaveBeenCalledExactlyOnceWith(
          { error: { status: 401, ...internalError.error } },
          { refresh: expect.any(Function) },
        )

        const onResultFetched = vi.fn()
        renderHook(() =>
          useCurrentUser(undefined, {
            onResult: onResultFetched,
          }),
        )

        await waitFor(() =>
          expect(onResultFetched).toHaveBeenCalledExactlyOnceWith(
            { data: currentUser },
            { refresh: expect.any(Function) },
          ),
        )
      })
    })
  })

  describe('useUpdateUser', () => {
    it('should calls updateUserAction once', async () => {
      const { result } = renderHook(() => useUpdateUser())

      result.current.updateUser('id', updateRequest)

      await waitFor(() =>
        expect(updateUserAction).toHaveBeenCalledExactlyOnceWith(
          'id',
          updateRequest,
        ),
      )
    })

    it('should calls onSettled when success', async () => {
      const expectedData: ActionState<UpdateUserRequest, User> = {
        data: {
          id: 'id',
          name: updateRequest.name,
          email: updateRequest.email,
          roles: updateRequest.roles.map((r) => ({ role: r.role })),
        },
      }
      vi.mocked(updateUserAction).mockResolvedValueOnce(expectedData)
      const onSettled = vi.fn()
      const { result } = renderHook(() => useUpdateUser(onSettled))

      result.current.updateUser('id', updateRequest)

      await waitFor(() =>
        expect(onSettled).toHaveBeenCalledExactlyOnceWith(
          { id: 'id', data: updateRequest },
          expectedData,
        ),
      )
    })

    it('should calls onSettled when failed', async () => {
      const expectedData: ActionState<UpdateUserRequest, User> = {
        error: { status: 500, ...internalError.error },
      }
      vi.mocked(updateUserAction).mockResolvedValueOnce(expectedData)
      const onSettled = vi.fn()
      const { result } = renderHook(() => useUpdateUser(onSettled))

      result.current.updateUser('id', updateRequest)

      await waitFor(() =>
        expect(onSettled).toHaveBeenCalledExactlyOnceWith(
          { id: 'id', data: updateRequest },
          expectedData,
        ),
      )
    })

    it('should set pendingUpdate while updateUserAction is pending', async () => {
      let resolve!: (v: ActionState<UpdateUserRequest, User>) => void
      vi.mocked(updateUserAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useUpdateUser())

      result.current.updateUser('id', updateRequest)

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([
          { id: 'id', data: updateRequest },
        ]),
      )

      await act(async () => {
        resolve({
          data: {
            id: 'id',
            name: updateRequest.name,
            email: updateRequest.email,
            roles: [{ role: Role.admin }],
          },
        })
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([]),
      )
    })

    it('should invalidate users and current-user query caches on success', async () => {
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useUpdateUser())

      result.current.updateUser('id', updateRequest)

      await waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({
          queryKey: ['users'],
        })
        expect(invalidateSpy).toHaveBeenCalledWith({
          queryKey: ['current-user'],
        })
      })
    })
  })

  describe('useUpdateCurrentUser', () => {
    it('should calls updateCurrentUserAction once', async () => {
      const { result } = renderHook(() => useUpdateCurrentUser())

      result.current.updateCurrentUser(updateCurrentRequest)

      await waitFor(() =>
        expect(updateCurrentUserAction).toHaveBeenCalledExactlyOnceWith(
          updateCurrentRequest,
        ),
      )
    })

    it('should calls onSettled when success', async () => {
      const expectedData: ActionState<UpdateCurrentUserRequest, User> = {
        data: {
          id: 'id',
          name: updateCurrentRequest.name,
          email: updateCurrentRequest.email,
          roles: [{ role: Role.admin }],
        },
      }
      vi.mocked(updateCurrentUserAction).mockResolvedValueOnce(expectedData)
      const onSettled = vi.fn()
      const { result } = renderHook(() => useUpdateCurrentUser(onSettled))

      result.current.updateCurrentUser(updateCurrentRequest)

      await waitFor(() =>
        expect(onSettled).toHaveBeenCalledExactlyOnceWith(
          updateCurrentRequest,
          expectedData,
        ),
      )
    })

    it('should calls onSettled when failed', async () => {
      const expectedData: ActionState<UpdateCurrentUserRequest, User> = {
        error: { status: 500, ...internalError.error },
      }
      vi.mocked(updateCurrentUserAction).mockResolvedValueOnce(expectedData)
      const onSettled = vi.fn()
      const { result } = renderHook(() => useUpdateCurrentUser(onSettled))

      result.current.updateCurrentUser(updateCurrentRequest)

      await waitFor(() =>
        expect(onSettled).toHaveBeenCalledExactlyOnceWith(
          updateCurrentRequest,
          expectedData,
        ),
      )
    })

    it('should set pendingUpdate while updateCurrentUserAction is pending', async () => {
      let resolve!: (v: ActionState<UpdateCurrentUserRequest, User>) => void
      vi.mocked(updateCurrentUserAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useUpdateCurrentUser())

      result.current.updateCurrentUser(updateCurrentRequest)

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([
          updateCurrentRequest,
        ]),
      )

      await act(async () => {
        resolve({
          data: {
            id: 'id',
            name: updateCurrentRequest.name,
            email: updateCurrentRequest.email,
            roles: [{ role: Role.admin }],
          },
        })
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([]),
      )
    })

    it('should invalidate current-user and users query caches on success', async () => {
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useUpdateCurrentUser())

      result.current.updateCurrentUser(updateCurrentRequest)

      await waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({
          queryKey: ['current-user'],
        })
        expect(invalidateSpy).toHaveBeenCalledWith({
          queryKey: ['users'],
        })
      })
    })
  })
})
