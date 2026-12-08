import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useCreateStaff,
  useDeleteStaff,
  useStaff,
  useUpdateStaff,
  type UpdateStaffVariables,
} from './staff.hook'
import type { Staff } from './staff.types'
import {
  createStaffAction,
  deleteStaffAction,
  updateStaffAction,
} from './staff.action'
import { getStaffQuery, type GetStaffQueryResult } from './staff.query'
import type { CreateStaffRequest, UpdateStaffRequest } from './staff.schema'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import { AcademicDegree, EmploymentStatus } from '../utils'
import { queryClient } from '../common/query-client'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'

vi.mock('./staff.query', () => ({
  getStaffQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'id',
          name: 'Siti Rahayu',
          displayName: 'Siti Rahayu, S.Kom.',
          facultyId: null,
          programId: null,
          employmentStatus: 'asn',
          rankId: 'rank-1',
          functionalTitleId: null,
          academicDegree: 'bachelor',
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

vi.mock('./staff.action', () => ({
  createStaffAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Siti Rahayu',
      displayName: 'Siti Rahayu, S.Kom.',
      facultyId: null,
      programId: null,
      employmentStatus: 'asn',
      rankId: 'rank-1',
      functionalTitleId: null,
      academicDegree: 'bachelor',
    },
  }),
  deleteStaffAction: vi.fn().mockResolvedValue({
    data: true,
  }),
  updateStaffAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Siti Rahayu Revisi',
      displayName: 'Siti Rahayu, M.Kom.',
      facultyId: 'faculty-1',
      programId: null,
      employmentStatus: 'asn',
      rankId: 'rank-1',
      functionalTitleId: 'ft-1',
      academicDegree: 'master',
    },
  }),
}))

describe('StaffHook', () => {
  const createRequest: CreateStaffRequest = {
    name: 'Siti Rahayu',
    displayName: 'Siti Rahayu, S.Kom.',
    facultyId: null,
    programId: null,
    employmentStatus: EmploymentStatus.asn,
    rankId: 'rank-1',
    functionalTitleId: null,
    academicDegree: AcademicDegree.bachelor,
  }

  const staffData: PaginatedData<Staff> = {
    data: [
      {
        id: 'id',
        name: 'Siti Rahayu',
        displayName: 'Siti Rahayu, S.Kom.',
        facultyId: null,
        programId: null,
        employmentStatus: EmploymentStatus.asn,
        rankId: 'rank-1',
        functionalTitleId: null,
        academicDegree: AcademicDegree.bachelor,
      },
    ],
    pagination: {
      total: 1,
      page: 1,
      pageSize: 10,
    },
  }

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  describe('useStaff', () => {
    it('should have staff set when initialState have it and not run getStaffQuery', () => {
      const { result } = renderHook(() => useStaff({ data: staffData }))

      expect(result.current.staff).toStrictEqual(staffData)
      expect(getStaffQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState have it and not run getStaffQuery', async () => {
      const { result } = renderHook(() =>
        useStaff({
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
      expect(getStaffQuery).not.toHaveBeenCalled()
    })

    it('should run getStaffQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useStaff())

      expect(getStaffQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.staff).toBeTruthy())
    })

    it('should run getStaffQuery when initialState is empty with correct params', async () => {
      const params = {
        search: 'siti',
        facultyId: 'faculty-1',
        employmentStatus: EmploymentStatus.asn,
        academicDegree: AcademicDegree.bachelor,
        page: 1,
        pageSize: 10,
      }
      const { result } = renderHook(() => useStaff(undefined, params))

      expect(getStaffQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        params,
      )
      await waitFor(() => expect(result.current.staff).toBeTruthy())
    })

    it('should call onResult with settled result and refresh helper', async () => {
      const onResult = vi.fn()
      const { result } = renderHook(() =>
        useStaff(undefined, undefined, { onResult }),
      )

      await waitFor(() => expect(result.current.staff).toBeTruthy())
      expect(onResult).toHaveBeenCalledExactlyOnceWith(
        { data: staffData },
        { refresh: expect.any(Function) },
      )
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve!: (v: GetStaffQueryResult) => void
        vi.mocked(getStaffQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useStaff({
            error: { status: 500, ...internalError.error },
          }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: staffData })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getStaffQuery on refresh', async () => {
        const { result } = renderHook(() => useStaff())
        await waitFor(() => expect(result.current.staff).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(getStaffQuery).toHaveBeenCalledTimes(2))
      })

      it('should set error when getStaffQuery failed', async () => {
        vi.mocked(getStaffQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useStaff())

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() =>
          expect(result.current.error).toStrictEqual({
            ...internalError.error,
            status: 500,
          }),
        )
      })
    })
  })

  describe('useCreateStaff', () => {
    it('should call createStaffAction once', async () => {
      const { result } = renderHook(() => useCreateStaff())

      result.current.createStaff(createRequest)

      await waitFor(() =>
        expect(createStaffAction).toHaveBeenCalledExactlyOnceWith(
          createRequest,
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<CreateStaffRequest, Staff> = {
        data: {
          id: 'id',
          ...createRequest,
        },
      }
      vi.mocked(createStaffAction).mockResolvedValueOnce(expectedData)
      let receivedArgs: CreateStaffRequest
      let receivedData: ActionState<CreateStaffRequest, Staff>
      const { result } = renderHook(() =>
        useCreateStaff((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createStaff(createRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(createRequest))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<CreateStaffRequest, Staff> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createStaffAction).mockResolvedValueOnce(expectedData)
      let receivedArgs: CreateStaffRequest
      let receivedData: ActionState<CreateStaffRequest, Staff>
      const { result } = renderHook(() =>
        useCreateStaff((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createStaff(createRequest)

      await waitFor(() => expect(receivedArgs).toStrictEqual(createRequest))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should update pendingCreation list when called', async () => {
      let resolve!: (v: ActionState<CreateStaffRequest, Staff>) => void
      vi.mocked(createStaffAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useCreateStaff())

      expect(result.current.pendingCreation.length).toBe(0)

      result.current.createStaff(createRequest)

      await waitFor(() => expect(result.current.pendingCreation.length).toBe(1))

      await act(async () => {
        resolve({ data: { id: 'id', ...createRequest } })
      })

      await waitFor(() => expect(result.current.pendingCreation.length).toBe(0))
    })

    it('should invalidate staff query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useCreateStaff())

      result.current.createStaff(createRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({
          queryKey: ['staff'],
        }),
      )
    })

    it('should not invalidate staff query when failed', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(createStaffAction).mockResolvedValueOnce({
        error: {
          status: 500,
          ...internalError.error,
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useCreateStaff(() => {
          settled = true
        }),
      )

      result.current.createStaff(createRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })

    it('should not invalidate staff query when validation errors returned', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(createStaffAction).mockResolvedValueOnce({
        errors: {
          name: 'Wajib diisi',
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useCreateStaff(() => {
          settled = true
        }),
      )

      result.current.createStaff(createRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })

  describe('useDeleteStaff', () => {
    const staffToDelete: Staff = staffData.data[0]!

    it('should call deleteStaffAction once with staff id', async () => {
      const { result } = renderHook(() => useDeleteStaff())

      result.current.deleteStaff(staffToDelete)

      await waitFor(() =>
        expect(deleteStaffAction).toHaveBeenCalledExactlyOnceWith(
          staffToDelete.id,
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<string, boolean> = { data: true }
      vi.mocked(deleteStaffAction).mockResolvedValueOnce(expectedData)
      let receivedStaff: Staff
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteStaff((staffMember, data) => {
          receivedStaff = staffMember
          receivedData = data
        }),
      )

      result.current.deleteStaff(staffToDelete)

      await waitFor(() => expect(receivedStaff).toStrictEqual(staffToDelete))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<string, boolean> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(deleteStaffAction).mockResolvedValueOnce(expectedData)
      let receivedStaff: Staff
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteStaff((staffMember, data) => {
          receivedStaff = staffMember
          receivedData = data
        }),
      )

      result.current.deleteStaff(staffToDelete)

      await waitFor(() => expect(receivedStaff).toStrictEqual(staffToDelete))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should update pendingDeletion list when called', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteStaffAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useDeleteStaff())

      expect(result.current.pendingDeletion.length).toBe(0)

      result.current.deleteStaff(staffToDelete)

      await waitFor(() => expect(result.current.pendingDeletion.length).toBe(1))

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() => expect(result.current.pendingDeletion.length).toBe(0))
    })

    it('should invalidate staff query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useDeleteStaff())

      result.current.deleteStaff(staffToDelete)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({
          queryKey: ['staff'],
        }),
      )
    })

    it('should not invalidate staff query when failed', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(deleteStaffAction).mockResolvedValueOnce({
        error: {
          status: 500,
          ...internalError.error,
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useDeleteStaff(() => {
          settled = true
        }),
      )

      result.current.deleteStaff(staffToDelete)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })

  describe('useUpdateStaff', () => {
    const updateRequest: UpdateStaffRequest = {
      name: 'Siti Rahayu Revisi',
      displayName: 'Siti Rahayu, M.Kom.',
      facultyId: 'faculty-1',
      programId: null,
      employmentStatus: EmploymentStatus.asn,
      rankId: 'rank-1',
      functionalTitleId: 'ft-1',
      academicDegree: AcademicDegree.master,
    }

    it('should call updateStaffAction once', async () => {
      const { result } = renderHook(() => useUpdateStaff())

      result.current.updateStaff('id', updateRequest)

      await waitFor(() =>
        expect(updateStaffAction).toHaveBeenCalledExactlyOnceWith(
          'id',
          updateRequest,
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<UpdateStaffRequest, Staff> = {
        data: {
          id: 'id',
          ...updateRequest,
        },
      }
      vi.mocked(updateStaffAction).mockResolvedValueOnce(expectedData)
      let receivedVars: UpdateStaffVariables
      let receivedData: ActionState<UpdateStaffRequest, Staff>
      const { result } = renderHook(() =>
        useUpdateStaff((vars, data) => {
          receivedVars = vars
          receivedData = data
        }),
      )

      result.current.updateStaff('id', updateRequest)

      await waitFor(() =>
        expect(receivedVars).toStrictEqual({ id: 'id', data: updateRequest }),
      )
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<UpdateStaffRequest, Staff> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(updateStaffAction).mockResolvedValueOnce(expectedData)
      let receivedVars: UpdateStaffVariables
      let receivedData: ActionState<UpdateStaffRequest, Staff>
      const { result } = renderHook(() =>
        useUpdateStaff((vars, data) => {
          receivedVars = vars
          receivedData = data
        }),
      )

      result.current.updateStaff('id', updateRequest)

      await waitFor(() =>
        expect(receivedVars).toStrictEqual({ id: 'id', data: updateRequest }),
      )
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should update pendingUpdate list when called', async () => {
      let resolve!: (v: ActionState<UpdateStaffRequest, Staff>) => void
      vi.mocked(updateStaffAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useUpdateStaff())

      expect(result.current.pendingUpdate.length).toBe(0)

      result.current.updateStaff('id', updateRequest)

      await waitFor(() => expect(result.current.pendingUpdate.length).toBe(1))

      await act(async () => {
        resolve({ data: { id: 'id', ...updateRequest } })
      })

      await waitFor(() => expect(result.current.pendingUpdate.length).toBe(0))
    })

    it('should invalidate staff query when success', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useUpdateStaff())

      result.current.updateStaff('id', updateRequest)

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith({
          queryKey: ['staff'],
        }),
      )
    })

    it('should not invalidate staff query when failed', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(updateStaffAction).mockResolvedValueOnce({
        error: {
          status: 500,
          ...internalError.error,
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useUpdateStaff(() => {
          settled = true
        }),
      )

      result.current.updateStaff('id', updateRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })

    it('should not invalidate staff query when validation errors returned', async () => {
      const spy = vi.spyOn(queryClient, 'invalidateQueries')
      vi.mocked(updateStaffAction).mockResolvedValueOnce({
        errors: {
          name: 'Wajib diisi',
        },
      })
      let settled = false
      const { result } = renderHook(() =>
        useUpdateStaff(() => {
          settled = true
        }),
      )

      result.current.updateStaff('id', updateRequest)

      await waitFor(() => expect(settled).toBe(true))
      expect(spy).not.toHaveBeenCalled()
    })
  })
})
