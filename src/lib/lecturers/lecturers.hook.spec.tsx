import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCreateLecturer } from './lecturers.hook'
import {
  AcademicDegree,
  EmploymentStatus,
  type Lecturer,
} from './lecturer.types'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'
import { createLecturerAction } from './lecturers.action'
import type { CreateLecturerRequest } from './lecturers.schema'
import type { ActionState } from '../common/types'

vi.mock('./lecturers.action', () => ({
  createLecturerAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Budi Santoso',
      displayName: 'Dr. Budi Santoso, M.T.',
      programId: 'program-1',
      employmentStatus: 'asn',
      rankId: 'rank-1',
      functionalTitleId: 'ft-1',
      academicDegree: 'doctorate',
    },
  }),
}))

describe('LecturerHook', () => {
  const request: CreateLecturerRequest = {
    name: 'Budi Santoso',
    displayName: 'Dr. Budi Santoso, M.T.',
    programId: 'program-1',
    employmentStatus: EmploymentStatus.asn,
    rankId: 'rank-1',
    functionalTitleId: 'ft-1',
    academicDegree: AcademicDegree.doctorate,
  }

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('useCreateLecturer', () => {
    it('should call createLecturerAction once', async () => {
      const { result } = renderHook(() => useCreateLecturer())

      result.current.createLecturer(request)

      await waitFor(() =>
        expect(createLecturerAction).toHaveBeenCalledExactlyOnceWith(request),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<CreateLecturerRequest, Lecturer> = {
        data: {
          id: 'id',
          ...request,
        },
      }
      vi.mocked(createLecturerAction).mockResolvedValueOnce(expectedData)
      let receivedArgs: CreateLecturerRequest
      let receivedData: ActionState<CreateLecturerRequest, Lecturer>
      const { result } = renderHook(() =>
        useCreateLecturer((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createLecturer(request)

      await waitFor(() => expect(receivedArgs).toStrictEqual(request))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<CreateLecturerRequest, Lecturer> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createLecturerAction).mockResolvedValueOnce(expectedData)
      let receivedData: ActionState<CreateLecturerRequest, Lecturer>
      const { result } = renderHook(() =>
        useCreateLecturer((_args, data) => {
          receivedData = data
        }),
      )

      result.current.createLecturer(request)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingCreation while mutation is pending', async () => {
      let resolve!: (v: ActionState<CreateLecturerRequest, Lecturer>) => void
      vi.mocked(createLecturerAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useCreateLecturer())

      expect(result.current.pendingCreation).toStrictEqual([])

      act(() => {
        result.current.createLecturer(request)
      })

      await waitFor(() =>
        expect(result.current.pendingCreation).toStrictEqual([request]),
      )

      await act(async () => {
        resolve({
          data: {
            id: 'id',
            ...request,
          },
        })
      })

      await waitFor(() =>
        expect(result.current.pendingCreation).toStrictEqual([]),
      )
    })
  })
})
