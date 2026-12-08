import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCreateStaff } from './staff.hook'
import type { Staff } from './staff.types'
import { createStaffAction } from './staff.action'
import type { CreateStaffRequest } from './staff.schema'
import type { ActionState } from '../common/types'
import { AcademicDegree, EmploymentStatus } from '../utils'
import { queryClient } from '../common/query-client'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'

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

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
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
})
