import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCreateUser, useUsers } from './users.hook'
import { Role, type User } from './user.types'
import { act, waitFor } from '@testing-library/react'
import { internalError } from '../../../test/mock/http-response/common.response'
import { renderHook } from '../../../test/rtl-helper'
import { createUserAction } from './users.action'
import { getUsersQuery, type GetUsersQueryResult } from './users.query'
import type { CreateUserRequest } from './users.schema'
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
})
