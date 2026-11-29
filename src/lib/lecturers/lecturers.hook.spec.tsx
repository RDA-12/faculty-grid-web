import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useCreateLecturer,
  useDeleteLecturer,
  useLecturers,
} from './lecturers.hook'
import type { PaginatedData } from '../common/pagination'
import {
  AcademicDegree,
  EmploymentStatus,
  type Lecturer,
} from './lecturer.types'
import {
  getLecturersQuery,
  type GetLecturersQueryResult,
} from './lecturers.query'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'
import { createLecturerAction, deleteLecturerAction } from './lecturers.action'
import type { CreateLecturerRequest } from './lecturers.schema'
import type { ActionState } from '../common/types'

vi.mock('./lecturers.query', () => ({
  getLecturersQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'id',
          name: 'Budi Santoso',
          displayName: 'Dr. Budi Santoso, M.T.',
          programId: 'program-1',
          employmentStatus: 'asn',
          rankId: 'rank-1',
          functionalTitleId: 'ft-1',
          academicDegree: 'doctorate',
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
  deleteLecturerAction: vi.fn().mockResolvedValue({
    data: true,
  }),
}))

describe('LecturerHook', () => {
  const lecturers: PaginatedData<Lecturer> = {
    data: [
      {
        id: 'id',
        name: 'Budi Santoso',
        displayName: 'Dr. Budi Santoso, M.T.',
        programId: 'program-1',
        employmentStatus: EmploymentStatus.asn,
        rankId: 'rank-1',
        functionalTitleId: 'ft-1',
        academicDegree: AcademicDegree.doctorate,
      },
    ],
    pagination: {
      total: 1,
      page: 1,
      pageSize: 10,
    },
  }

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

  describe('useLecturers', () => {
    it('should have lecturers set when initialState have it and not run getLecturersQuery', () => {
      const { result } = renderHook(() => useLecturers({ data: lecturers }))

      expect(result.current.lecturers).toStrictEqual(lecturers)
      expect(getLecturersQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState have it and not run getLecturersQuery', async () => {
      const { result } = renderHook(() =>
        useLecturers({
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
      expect(getLecturersQuery).not.toHaveBeenCalled()
    })

    it('should run getLecturersQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useLecturers())

      expect(getLecturersQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.lecturers).toBeTruthy())
    })

    it('should run getLecturersQuery when initialState is empty with correct params', async () => {
      const params = {
        search: 'budi',
        programId: 'program-1',
        employmentStatus: EmploymentStatus.asn,
        academicDegree: AcademicDegree.doctorate,
        rankId: 'rank-1',
        functionalTitleId: 'ft-1',
      }
      const { result } = renderHook(() => useLecturers(undefined, params))

      expect(getLecturersQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        params,
      )
      await waitFor(() => expect(result.current.lecturers).toBeTruthy())
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve: (v: GetLecturersQueryResult) => void
        vi.mocked(getLecturersQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useLecturers({ error: { status: 500, ...internalError.error } }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: lecturers })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getLecturersQuery once', async () => {
        const { result } = renderHook(() => useLecturers())
        await waitFor(() => expect(result.current.lecturers).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(getLecturersQuery).toHaveBeenCalledTimes(2))
      })

      it('should set error when getLecturersQuery failed', async () => {
        vi.mocked(getLecturersQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useLecturers())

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

  describe('useDeleteLecturer', () => {
    it('should call deleteLecturerAction once', async () => {
      const { result } = renderHook(() => useDeleteLecturer())

      result.current.deleteLecturer({
        id: 'id',
        name: 'Budi Santoso',
        displayName: 'Dr. Budi Santoso, M.T.',
        programId: 'program-1',
        employmentStatus: EmploymentStatus.asn,
        rankId: 'rank-1',
        functionalTitleId: 'ft-1',
        academicDegree: AcademicDegree.doctorate,
      })

      await waitFor(() =>
        expect(deleteLecturerAction).toHaveBeenCalledExactlyOnceWith('id'),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<string, boolean> = {
        data: true,
      }
      vi.mocked(deleteLecturerAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: Lecturer = {
        id: 'id',
        name: 'Budi Santoso',
        displayName: 'Dr. Budi Santoso, M.T.',
        programId: 'program-1',
        employmentStatus: EmploymentStatus.asn,
        rankId: 'rank-1',
        functionalTitleId: 'ft-1',
        academicDegree: AcademicDegree.doctorate,
      }
      let receivedArgs: Lecturer
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteLecturer((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteLecturer(expectedArgs)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<string, boolean> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(deleteLecturerAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: Lecturer = {
        id: 'id',
        name: 'Budi Santoso',
        displayName: 'Dr. Budi Santoso, M.T.',
        programId: 'program-1',
        employmentStatus: EmploymentStatus.asn,
        rankId: 'rank-1',
        functionalTitleId: 'ft-1',
        academicDegree: AcademicDegree.doctorate,
      }
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteLecturer((_args, data) => {
          receivedData = data
        }),
      )

      result.current.deleteLecturer(expectedArgs)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingDeletion while mutation is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteLecturerAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const lecturer: Lecturer = {
        id: 'id',
        name: 'Budi Santoso',
        displayName: 'Dr. Budi Santoso, M.T.',
        programId: 'program-1',
        employmentStatus: EmploymentStatus.asn,
        rankId: 'rank-1',
        functionalTitleId: 'ft-1',
        academicDegree: AcademicDegree.doctorate,
      }
      const { result } = renderHook(() => useDeleteLecturer())

      expect(result.current.pendingDeletion).toStrictEqual([])

      act(() => {
        result.current.deleteLecturer(lecturer)
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([lecturer]),
      )

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([]),
      )
    })
  })
})
