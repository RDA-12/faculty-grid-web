import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useCreateRank,
  useDeleteRank,
  useRank,
  useRanks,
  useUpdateRank,
  type UpdateRankVariables,
} from './rank.hook'
import type { PaginatedData } from '../common/pagination'
import { RankType, type Rank } from './rank.types'
import {
  getRankByIdQuery,
  getRanksQuery,
  type GetRankByIdQueryResult,
  type GetRanksQueryResult,
} from './rank.query'
import { internalError } from '../../../test/mock/http-response/common.response'
import { act, renderHook, waitFor } from '../../../test/rtl-helper'
import {
  createRankAction,
  deleteRankAction,
  updateRankAction,
} from './rank.action'
import type { CreateRankRequest, UpdateRankRequest } from './rank.schema'
import type { ActionState } from '../common/types'

vi.mock('./rank.query', () => ({
  getRanksQuery: vi.fn().mockResolvedValue({
    data: {
      data: [
        {
          id: 'id',
          name: 'Penata Muda (III/a)',
          shortName: 'Penda Tk. 1 III/a',
          type: 'asn',
        },
      ],
      pagination: {
        total: 1,
        page: 1,
        pageSize: 10,
      },
    },
  }),
  getRankByIdQuery: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Penata Muda (III/a)',
      shortName: 'Penda Tk. 1 III/a',
      type: 'asn',
    },
  }),
}))
vi.mock('./rank.action', () => ({
  createRankAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Penata Muda (III/a)',
      shortName: 'Penda Tk. 1 III/a',
      type: 'asn',
    },
  }),
  updateRankAction: vi.fn().mockResolvedValue({
    data: {
      id: 'id',
      name: 'Penata (III/c)',
      shortName: 'Penata III/c',
      type: 'asn',
    },
  }),
  deleteRankAction: vi.fn().mockResolvedValue({
    data: true,
  }),
}))

describe('RankHook', () => {
  const ranks: PaginatedData<Rank> = {
    data: [
      {
        id: 'id',
        name: 'Penata Muda (III/a)',
        shortName: 'Penda Tk. 1 III/a',
        type: RankType.asn,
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

  describe('useRanks', () => {
    it('should have ranks set when initialState have it and not run getRanksQuery', () => {
      const { result } = renderHook(() => useRanks({ data: ranks }))

      expect(result.current.ranks).toStrictEqual(ranks)
      expect(getRanksQuery).not.toHaveBeenCalled()
    })

    it('should have error set when initialState have it and not run getRanksQuery', async () => {
      const { result } = renderHook(() =>
        useRanks({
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
      expect(getRanksQuery).not.toHaveBeenCalled()
    })

    it('should run getRanksQuery when initialState is empty', async () => {
      const { result } = renderHook(() => useRanks())

      expect(getRanksQuery).toHaveBeenCalledOnce()
      await waitFor(() => expect(result.current.ranks).toBeTruthy())
    })

    it('should run getRanksQuery when initialState is empty with correct params', async () => {
      const { result } = renderHook(() =>
        useRanks(undefined, { search: 'penata', type: RankType.asn }),
      )

      expect(getRanksQuery).toHaveBeenCalledExactlyOnceWith(expect.anything(), {
        search: 'penata',
        type: RankType.asn,
      })
      await waitFor(() => expect(result.current.ranks).toBeTruthy())
    })

    describe('refresh', () => {
      it('should set isLoading to true and error to null when refresh invoked', async () => {
        let resolve: (v: GetRanksQueryResult) => void
        vi.mocked(getRanksQuery).mockImplementationOnce(
          () =>
            new Promise((r) => {
              resolve = r
            }),
        )
        const { result } = renderHook(() =>
          useRanks({ error: { status: 500, ...internalError.error } }),
        )
        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(result.current.isLoading).toBeTruthy())
        await waitFor(() => expect(result.current.error).toBeFalsy())

        await act(async () => {
          resolve({ data: ranks })
        })

        await waitFor(() => expect(result.current.isLoading).toBeFalsy())
        await waitFor(() => expect(result.current.error).toBeFalsy())
      })

      it('should call getRanksQuery once', async () => {
        const { result } = renderHook(() => useRanks())
        await waitFor(() => expect(result.current.ranks).toBeTruthy())

        result.current.refresh()

        await waitFor(() => expect(getRanksQuery).toHaveBeenCalledTimes(2))
      })

      it('should set error when getRanksQuery failed', async () => {
        vi.mocked(getRanksQuery).mockResolvedValueOnce({
          error: { ...internalError.error, status: 500 },
        })
        const { result } = renderHook(() => useRanks())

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

  describe('useCreateRank', () => {
    it('should call createRankAction once', async () => {
      const { result } = renderHook(() => useCreateRank())

      result.current.createRank({
        name: 'new rank',
        shortName: 'nr',
        type: RankType.asn,
      })

      await waitFor(() =>
        expect(createRankAction).toHaveBeenCalledExactlyOnceWith({
          name: 'new rank',
          shortName: 'nr',
          type: RankType.asn,
        }),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<CreateRankRequest, Rank> = {
        data: {
          id: 'id',
          name: 'new rank',
          shortName: 'nr',
          type: RankType.asn,
        },
      }
      vi.mocked(createRankAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: CreateRankRequest = {
        name: 'new rank',
        shortName: 'nr',
        type: RankType.asn,
      }
      let receivedArgs: CreateRankRequest
      let receivedData: ActionState<CreateRankRequest, Rank>
      const { result } = renderHook(() =>
        useCreateRank((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.createRank(expectedArgs)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<CreateRankRequest, Rank> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(createRankAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: CreateRankRequest = {
        name: 'new rank',
        shortName: 'nr',
        type: RankType.asn,
      }
      let receivedData: ActionState<CreateRankRequest, Rank>
      const { result } = renderHook(() =>
        useCreateRank((_args, data) => {
          receivedData = data
        }),
      )

      result.current.createRank(expectedArgs)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingCreation while mutation is pending', async () => {
      let resolve!: (v: ActionState<CreateRankRequest, Rank>) => void
      vi.mocked(createRankAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const request: CreateRankRequest = {
        name: 'Penata Muda (III/a)',
        shortName: 'Penda Tk. 1 III/a',
        type: RankType.asn,
      }
      const { result } = renderHook(() => useCreateRank())

      expect(result.current.pendingCreation).toStrictEqual([])

      act(() => {
        result.current.createRank(request)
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

  describe('useDeleteRank', () => {
    it('should call deleteRankAction once', async () => {
      const { result } = renderHook(() => useDeleteRank())

      result.current.deleteRank({
        id: 'id',
        name: 'Penata Muda (III/a)',
        shortName: 'Penda Tk. 1 III/a',
        type: RankType.asn,
      })

      await waitFor(() =>
        expect(deleteRankAction).toHaveBeenCalledExactlyOnceWith('id'),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<string, boolean> = {
        data: true,
      }
      vi.mocked(deleteRankAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: Rank = {
        id: 'id',
        name: 'Penata Muda (III/a)',
        shortName: 'Penda Tk. 1 III/a',
        type: RankType.asn,
      }
      let receivedArgs: Rank
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteRank((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.deleteRank(expectedArgs)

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
      vi.mocked(deleteRankAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: Rank = {
        id: 'id',
        name: 'Penata Muda (III/a)',
        shortName: 'Penda Tk. 1 III/a',
        type: RankType.asn,
      }
      let receivedData: ActionState<string, boolean>
      const { result } = renderHook(() =>
        useDeleteRank((_args, data) => {
          receivedData = data
        }),
      )

      result.current.deleteRank(expectedArgs)

      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingDeletion while mutation is pending', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteRankAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const rank: Rank = {
        id: 'id',
        name: 'Penata Muda (III/a)',
        shortName: 'Penda Tk. 1 III/a',
        type: RankType.asn,
      }
      const { result } = renderHook(() => useDeleteRank())

      expect(result.current.pendingDeletion).toStrictEqual([])

      act(() => {
        result.current.deleteRank(rank)
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([rank]),
      )

      await act(async () => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(result.current.pendingDeletion).toStrictEqual([]),
      )
    })
  })

  describe('useUpdateRank', () => {
    const updateRequest: UpdateRankRequest = {
      name: 'Penata (III/c)',
      shortName: 'Penata III/c',
      type: RankType.asn,
    }

    it('should call updateRankAction once', async () => {
      const { result } = renderHook(() => useUpdateRank())

      result.current.updateRank('id', updateRequest)

      await waitFor(() =>
        expect(updateRankAction).toHaveBeenCalledExactlyOnceWith(
          'id',
          updateRequest,
        ),
      )
    })

    it('should call onSettled when success', async () => {
      const expectedData: ActionState<UpdateRankRequest, Rank> = {
        data: {
          id: 'id',
          ...updateRequest,
        },
      }
      vi.mocked(updateRankAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: UpdateRankVariables = {
        id: 'id',
        data: updateRequest,
      }
      let receivedArgs: UpdateRankVariables
      let receivedData: ActionState<UpdateRankRequest, Rank>
      const { result } = renderHook(() =>
        useUpdateRank((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateRank(expectedArgs.id, expectedArgs.data)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should call onSettled when failed', async () => {
      const expectedData: ActionState<UpdateRankRequest, Rank> = {
        error: {
          status: 500,
          ...internalError.error,
        },
      }
      vi.mocked(updateRankAction).mockResolvedValueOnce(expectedData)
      const expectedArgs: UpdateRankVariables = {
        id: 'id',
        data: updateRequest,
      }
      let receivedArgs: UpdateRankVariables
      let receivedData: ActionState<UpdateRankRequest, Rank>
      const { result } = renderHook(() =>
        useUpdateRank((args, data) => {
          receivedArgs = args
          receivedData = data
        }),
      )

      result.current.updateRank(expectedArgs.id, expectedArgs.data)

      await waitFor(() => expect(receivedArgs).toStrictEqual(expectedArgs))
      await waitFor(() => expect(receivedData).toStrictEqual(expectedData))
    })

    it('should track pendingUpdate while mutation is pending', async () => {
      let resolve!: (v: ActionState<UpdateRankRequest, Rank>) => void
      vi.mocked(updateRankAction).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )
      const { result } = renderHook(() => useUpdateRank())

      expect(result.current.pendingUpdate).toStrictEqual([])

      act(() => {
        result.current.updateRank('id', updateRequest)
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([
          { id: 'id', data: updateRequest },
        ]),
      )

      await act(async () => {
        resolve({ data: ranks.data[0]! })
      })

      await waitFor(() =>
        expect(result.current.pendingUpdate).toStrictEqual([]),
      )
    })

    it('should call getRanksQuery once when success', async () => {
      renderHook(() => useRanks())
      const { result } = renderHook(() => useUpdateRank())

      result.current.updateRank('id', updateRequest)

      await waitFor(() => expect(getRanksQuery).toHaveBeenCalledOnce())
    })
  })

  describe('useRank', () => {
    it('should not run getRankByIdQuery when id is undefined or null', () => {
      renderHook(() => useRank(undefined))
      renderHook(() => useRank(null))

      expect(getRankByIdQuery).not.toHaveBeenCalled()
    })

    it('should run getRankByIdQuery with id and return rank', async () => {
      const { result } = renderHook(() => useRank('rank-1'))

      expect(getRankByIdQuery).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        'rank-1',
      )
      await waitFor(() =>
        expect(result.current.rank).toStrictEqual({
          id: 'id',
          name: 'Penata Muda (III/a)',
          shortName: 'Penda Tk. 1 III/a',
          type: 'asn',
        }),
      )
    })

    it('should set error when getRankByIdQuery fails', async () => {
      vi.mocked(getRankByIdQuery).mockResolvedValueOnce({
        error: { status: 404, title: 'Not found', detail: 'Not found' },
      })

      const { result } = renderHook(() => useRank('rank-1'))

      await waitFor(() => expect(result.current.isLoading).toBeFalsy())
      expect(result.current.error).toStrictEqual({
        status: 404,
        title: 'Not found',
        detail: 'Not found',
      })
    })

    it('should refetch and clear error when refresh is called', async () => {
      let resolve!: (v: GetRankByIdQueryResult) => void
      vi.mocked(getRankByIdQuery).mockResolvedValueOnce({
        error: { status: 500, ...internalError.error },
      })
      vi.mocked(getRankByIdQuery).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolve = r
          }),
      )

      const { result } = renderHook(() => useRank('rank-1'))
      await waitFor(() => expect(result.current.error).toBeTruthy())

      result.current.refresh()

      await waitFor(() => expect(result.current.isLoading).toBeTruthy())
      expect(result.current.error).toBeNull()

      await act(async () => {
        resolve({ data: ranks.data[0]! })
      })

      await waitFor(() => expect(result.current.isLoading).toBeFalsy())
      expect(result.current.rank).toStrictEqual(ranks.data[0])
    })
  })
})
