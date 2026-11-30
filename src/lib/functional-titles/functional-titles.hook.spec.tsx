import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useCreateFunctionalTitle,
  useDeleteFunctionalTitle,
  useFunctionalTitle,
  useFunctionalTitles,
  useUpdateFunctionalTitle,
  type UpdateFunctionalTitleVariables,
} from './functional-titles.hook'
import type { PaginatedData } from '../common/pagination'
import type { FunctionalTitle } from './functional-titles.types'
import {
  getFunctionalTitleByIdQuery,
  getFunctionalTitlesQuery,
  type GetFunctionalTitleByIdQueryResult,
  type GetFunctionalTitlesQueryResult,
} from './functional-titles.query'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'
import {
  createFunctionalTitleAction,
  deleteFunctionalTitleAction,
  updateFunctionalTitleAction,
} from './functional-titles.action'
import type {
  CreateFunctionalTitleRequest,
  UpdateFunctionalTitleRequest,
} from './functional-titles.schema'
import type { ActionState } from '../common/types'

vi.mock('./functional-titles.query', () => ({
  getFunctionalTitlesQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'id',
          name: 'Lektor',
        },
      ],
      pagination: {
        total: 1,
        page: 1,
        pageSize: 10,
      },
    },
  }),
  getFunctionalTitleByIdQuery: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Lektor',
    },
  }),
}))
vi.mock('./functional-titles.action', () => ({
  createFunctionalTitleAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Lektor',
    },
  }),
  updateFunctionalTitleAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Lektor Kepala',
    },
  }),
  deleteFunctionalTitleAction: vi.fn().mockResolvedValue({
    data: true,
  }),
}))

describe('FunctionalTitleHook', () => {
  const functionalTitles: PaginatedData<FunctionalTitle> = {
    data: [
      {
        id: 'id',
        name: 'Lektor',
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
  })

  describe('useFunctionalTitles', () => {
    it('should have functionalTitles set when initialState have it and not run getFunctionalTitlesQuery', () => {
      const { result } = renderHook(() =>
        useFunctionalTitles({ data: functionalTitles }),
      )

      expect(result.current.functionalTitles).toStrictEqual(functionalTitles)
      expect(getFunctionalTitlesQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState have it and not run getFunctionalTitlesQuery', async () => {
      const { result } = renderHook(() =>
        useFunctionalTitles({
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
      expect(getFunctionalTitlesQuery).not.toHaveBeenCalled()
    })

    it('should run getFunctionalTitlesQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useFunctionalTitles())

      expect(getFunctionalTitlesQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.functionalTitles).toBeTruthy())
    })

    it('should run getFunctionalTitlesQuery when initialState is empty with correct params', async () => {
      const { result } = renderHook(() =>
        useFunctionalTitles(undefined, { search: 'lektor' }),
      )

      expect(getFunctionalTitlesQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        {
          search: 'lektor',
        },
      )
      await waitFor(() => expect(result.current.functionalTitles).toBeTruthy())
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve: (v: GetFunctionalTitlesQueryResult) => void
        vi.mocked(getFunctionalTitlesQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useFunctionalTitles({
            error: { status: 500, ...internalError.error },
          }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: functionalTitles })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getFunctionalTitlesQuery once', async () => {
        const { result } = renderHook(() => useFunctionalTitles())
        await waitFor(() =>
          expect(result.current.functionalTitles).toBeTruthy(),
        )

        result.current.refresh()

        await waitFor(() =>
          expect(getFunctionalTitlesQuery).toHaveBeenCalledTimes(2),
        )
      })

      it('should set error when getFunctionalTitlesQuery failed', async () => {
        vi.mocked(getFunctionalTitlesQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useFunctionalTitles())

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

  describe('useCreateFunctionalTitle', () => {
    it('should call createFunctionalTitleAction once', async () => {
      const { result } = renderHook(() => useCreateFunctionalTitle())

      result.current.createFunctionalTitle({
        name: 'Lektor',
      })

      await waitFor(() =>
        expect(createFunctionalTitleAction).toHaveBeenCalledExactlyOnceWith({
          name: 'Lektor',
        }),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<
        CreateFunctionalTitleRequest,
        FunctionalTitle
      > = {
        data: {
          id: 'id',
          name: 'Lektor',
        },
      }
      vi.mocked(createFunctionalTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: CreateFunctionalTitleRequest = {
        name: 'Lektor',
      }
      let receivedArgs: CreateFunctionalTitleRequest
      let receivedData: ActionState<
        CreateFunctionalTitleRequest,
        FunctionalTitle
      >
      const { result } = renderHook(() =>
        useCreateFunctionalTitle((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createFunctionalTitle(expectedArgs)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<
        CreateFunctionalTitleRequest,
        FunctionalTitle
      > = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createFunctionalTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: CreateFunctionalTitleRequest = {
        name: 'Lektor',
      }
      let receivedData: ActionState<
        CreateFunctionalTitleRequest,
        FunctionalTitle
      >
      const { result } = renderHook(() =>
        useCreateFunctionalTitle((_args, data) => {
          receivedData = data
        }),
      )

      result.current.createFunctionalTitle(expectedArgs)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingCreation while mutation is pending', async () => {
      let resolve!: (
        v: ActionState<CreateFunctionalTitleRequest, FunctionalTitle>,
      ) => void
      vi.mocked(createFunctionalTitleAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const request: CreateFunctionalTitleRequest = {
        name: 'Lektor',
      }
      const { result } = renderHook(() => useCreateFunctionalTitle())

      expect(result.current.pendingCreation).toStrictEqual([])

      act(() => {
        result.current.createFunctionalTitle(request)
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

  describe('useDeleteFunctionalTitle', () => {
    it('should call deleteFunctionalTitleAction once', async () => {
      const { result } = renderHook(() => useDeleteFunctionalTitle())

      result.current.deleteFunctionalTitle({
        id: 'id',
        name: 'Lektor',
      })

      await waitFor(() =>
        expect(deleteFunctionalTitleAction).toHaveBeenCalledExactlyOnceWith(
          'id',
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<string, boolean> = {
        data: true,
      }
      vi.mocked(deleteFunctionalTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: FunctionalTitle = {
        id: 'id',
        name: 'Lektor',
      }
      let receivedArgs: FunctionalTitle
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteFunctionalTitle((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteFunctionalTitle(expectedArgs)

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
      vi.mocked(deleteFunctionalTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: FunctionalTitle = {
        id: 'id',
        name: 'Lektor',
      }
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteFunctionalTitle((_args, data) => {
          receivedData = data
        }),
      )

      result.current.deleteFunctionalTitle(expectedArgs)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingDeletion while mutation is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteFunctionalTitleAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const functionalTitle: FunctionalTitle = {
        id: 'id',
        name: 'Lektor',
      }
      const { result } = renderHook(() => useDeleteFunctionalTitle())

      expect(result.current.pendingDeletion).toStrictEqual([])

      act(() => {
        result.current.deleteFunctionalTitle(functionalTitle)
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([functionalTitle]),
      )

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([]),
      )
    })
  })

  describe('useUpdateFunctionalTitle', () => {
    const updateRequest: UpdateFunctionalTitleRequest = {
      name: 'Lektor Kepala',
    }

    it('should call updateFunctionalTitleAction once', async () => {
      const { result } = renderHook(() => useUpdateFunctionalTitle())

      result.current.updateFunctionalTitle('id', updateRequest)

      await waitFor(() =>
        expect(updateFunctionalTitleAction).toHaveBeenCalledExactlyOnceWith(
          'id',
          updateRequest,
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<
        UpdateFunctionalTitleRequest,
        FunctionalTitle
      > = {
        data: {
          id: 'id',
          ...updateRequest,
        },
      }
      vi.mocked(updateFunctionalTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: UpdateFunctionalTitleVariables = {
        id: 'id',
        data: updateRequest,
      }
      let receivedArgs: UpdateFunctionalTitleVariables
      let receivedData: ActionState<
        UpdateFunctionalTitleRequest,
        FunctionalTitle
      >
      const { result } = renderHook(() =>
        useUpdateFunctionalTitle((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateFunctionalTitle(expectedArgs.id, expectedArgs.data)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<
        UpdateFunctionalTitleRequest,
        FunctionalTitle
      > = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(updateFunctionalTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: UpdateFunctionalTitleVariables = {
        id: 'id',
        data: updateRequest,
      }
      let receivedArgs: UpdateFunctionalTitleVariables
      let receivedData: ActionState<
        UpdateFunctionalTitleRequest,
        FunctionalTitle
      >
      const { result } = renderHook(() =>
        useUpdateFunctionalTitle((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateFunctionalTitle(expectedArgs.id, expectedArgs.data)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingUpdate while mutation is pending', async () => {
      let resolve!: (
        v: ActionState<UpdateFunctionalTitleRequest, FunctionalTitle>,
      ) => void
      vi.mocked(updateFunctionalTitleAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useUpdateFunctionalTitle())

      expect(result.current.pendingUpdate).toStrictEqual([])

      act(() => {
        result.current.updateFunctionalTitle('id', updateRequest)
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([
          { id: 'id', data: updateRequest },
        ]),
      )

      await act(async () => {
        resolve({ data: functionalTitles.data[0]! })
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([]),
      )
    })

    it('should call getFunctionalTitlesQuery once when success', async () => {
      renderHook(() => useFunctionalTitles())
      const { result } = renderHook(() => useUpdateFunctionalTitle())

      result.current.updateFunctionalTitle('id', updateRequest)

      await waitFor(() =>
        expect(getFunctionalTitlesQuery).toHaveBeenCalledOnce(),
      )
    })
  })

  describe('useFunctionalTitle', () => {
    it('should not run getFunctionalTitleByIdQuery when id is undefined or null', () => {
      renderHook(() => useFunctionalTitle(undefined))
      renderHook(() => useFunctionalTitle(null))

      expect(getFunctionalTitleByIdQuery).not.toHaveBeenCalled()
    })

    it('should run getFunctionalTitleByIdQuery with id and return functionalTitle', async () => {
      const { result } = renderHook(() => useFunctionalTitle('ft-1'))

      expect(getFunctionalTitleByIdQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        'ft-1',
      )
      await waitFor(() =>
        expect(result.current.functionalTitle).toStrictEqual({
          id: 'id',
          name: 'Lektor',
        }),
      )
    })

    it('should set error when getFunctionalTitleByIdQuery fails', async () => {
      vi.mocked(getFunctionalTitleByIdQuery).mockResolvedValueOnce({
        error: { status: 404, title: 'Not found', detail: 'Not found' },
      })

      const { result } = renderHook(() => useFunctionalTitle('ft-1'))

      await waitFor(() => expect(result.current.isLoading).toBeFalsy())
      expect(result.current.error).toStrictEqual({
        status: 404,
        title: 'Not found',
        detail: 'Not found',
      })
    })

    it('should refetch and clear error when refresh is called', async () => {
      let resolve!: (v: GetFunctionalTitleByIdQueryResult) => void
      vi.mocked(getFunctionalTitleByIdQuery).mockResolvedValueOnce({
        error: { status: 500, ...internalError.error },
      })
      vi.mocked(getFunctionalTitleByIdQuery).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useFunctionalTitle('ft-1'))
      await waitFor(() => expect(result.current.error).toBeTruthy())

      result.current.refresh()

      await waitFor(() => expect(result.current.isLoading).toBeTruthy())
      expect(result.current.error).toBeNull()

      await act(async () => {
        resolve({ data: functionalTitles.data[0]! })
      })

      await waitFor(() => expect(result.current.isLoading).toBeFalsy())
      expect(result.current.functionalTitle).toStrictEqual(
        functionalTitles.data[0],
      )
    })
  })
})
