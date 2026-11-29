import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCreateTitle, useDeleteTitle, useTitles } from './titles.hook'
import type { PaginatedData } from '../common/pagination'
import { TitleScope, type Title } from './titles.types'
import { getTitlesQuery, type GetTitlesQueryResult } from './titles.query'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'
import { createTitleAction, deleteTitleAction } from './titles.action'
import type { CreateTitleRequest } from './titles.schema'
import type { ActionState } from '../common/types'

vi.mock('./titles.query', () => ({
  getTitlesQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'id',
          name: 'Dekan',
          scope: 'faculty',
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
vi.mock('./titles.action', () => ({
  createTitleAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Dekan',
      scope: 'faculty',
    },
  }),
  deleteTitleAction: vi.fn().mockResolvedValue({
    data: true,
  }),
}))

describe('TitleHook', () => {
  const titles: PaginatedData<Title> = {
    data: [
      {
        id: 'id',
        name: 'Dekan',
        scope: TitleScope.faculty,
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

  describe('useTitles', () => {
    it('should have titles set when initialState have it and not run getTitlesQuery', () => {
      const { result } = renderHook(() => useTitles({ data: titles }))

      expect(result.current.titles).toStrictEqual(titles)
      expect(getTitlesQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState have it and not run getTitlesQuery', async () => {
      const { result } = renderHook(() =>
        useTitles({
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
      expect(getTitlesQuery).not.toHaveBeenCalled()
    })

    it('should run getTitlesQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useTitles())

      expect(getTitlesQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.titles).toBeTruthy())
    })

    it('should run getTitlesQuery when initialState is empty with correct params', async () => {
      const { result } = renderHook(() =>
        useTitles(undefined, { search: 'dekan', scope: TitleScope.faculty }),
      )

      expect(getTitlesQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        {
          search: 'dekan',
          scope: TitleScope.faculty,
        },
      )
      await waitFor(() => expect(result.current.titles).toBeTruthy())
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve: (v: GetTitlesQueryResult) => void
        vi.mocked(getTitlesQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useTitles({ error: { status: 500, ...internalError.error } }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: titles })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getTitlesQuery once', async () => {
        const { result } = renderHook(() => useTitles())
        await waitFor(() => expect(result.current.titles).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(getTitlesQuery).toHaveBeenCalledTimes(2))
      })

      it('should set error when getTitlesQuery failed', async () => {
        vi.mocked(getTitlesQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useTitles())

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

  describe('useCreateTitle', () => {
    it('should call createTitleAction once', async () => {
      const { result } = renderHook(() => useCreateTitle())

      result.current.createTitle({
        name: 'new title',
        scope: TitleScope.faculty,
      })

      await waitFor(() =>
        expect(createTitleAction).toHaveBeenCalledExactlyOnceWith({
          name: 'new title',
          scope: TitleScope.faculty,
        }),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<CreateTitleRequest, Title> = {
        data: {
          id: 'id',
          name: 'new title',
          scope: TitleScope.faculty,
        },
      }
      vi.mocked(createTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: CreateTitleRequest = {
        name: 'new title',
        scope: TitleScope.faculty,
      }
      let receivedArgs: CreateTitleRequest
      let receivedData: ActionState<CreateTitleRequest, Title>
      const { result } = renderHook(() =>
        useCreateTitle((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createTitle(expectedArgs)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<CreateTitleRequest, Title> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: CreateTitleRequest = {
        name: 'new title',
        scope: TitleScope.faculty,
      }
      let receivedData: ActionState<CreateTitleRequest, Title>
      const { result } = renderHook(() =>
        useCreateTitle((_args, data) => {
          receivedData = data
        }),
      )

      result.current.createTitle(expectedArgs)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingCreation while mutation is pending', async () => {
      let resolve!: (v: ActionState<CreateTitleRequest, Title>) => void
      vi.mocked(createTitleAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const request: CreateTitleRequest = {
        name: 'Dekan',
        scope: TitleScope.faculty,
      }
      const { result } = renderHook(() => useCreateTitle())

      expect(result.current.pendingCreation).toStrictEqual([])

      act(() => {
        result.current.createTitle(request)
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

  describe('useDeleteTitle', () => {
    it('should call deleteTitleAction once', async () => {
      const { result } = renderHook(() => useDeleteTitle())

      result.current.deleteTitle({
        id: 'id',
        name: 'Dekan',
        scope: TitleScope.faculty,
      })

      await waitFor(() =>
        expect(deleteTitleAction).toHaveBeenCalledExactlyOnceWith('id'),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<string, boolean> = {
        data: true,
      }
      vi.mocked(deleteTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: Title = {
        id: 'id',
        name: 'Dekan',
        scope: TitleScope.faculty,
      }
      let receivedArgs: Title
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteTitle((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteTitle(expectedArgs)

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
      vi.mocked(deleteTitleAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: Title = {
        id: 'id',
        name: 'Dekan',
        scope: TitleScope.faculty,
      }
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteTitle((_args, data) => {
          receivedData = data
        }),
      )

      result.current.deleteTitle(expectedArgs)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingDeletion while mutation is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteTitleAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const title: Title = {
        id: 'id',
        name: 'Dekan',
        scope: TitleScope.faculty,
      }
      const { result } = renderHook(() => useDeleteTitle())

      expect(result.current.pendingDeletion).toStrictEqual([])

      act(() => {
        result.current.deleteTitle(title)
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([title]),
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
