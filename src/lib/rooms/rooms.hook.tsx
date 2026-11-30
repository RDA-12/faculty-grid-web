'use client'

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { CreateRoomRequest, RoomsQueryParams } from './rooms.schema'
import { createRoomAction } from './rooms.action'
import { getRoomsQuery, type GetRoomsQueryResult } from './rooms.query'
import httpClient from '../common/http-client/http-client.browser'
import type { ActionState } from '../common/types'
import type { Room } from './room.types'

const ROOMS_KEY = ['rooms'] as const

export function useRooms(
  initialState?: GetRoomsQueryResult,
  params?: RoomsQueryParams,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...ROOMS_KEY, params] : ROOMS_KEY,
    queryFn: () => getRoomsQuery(httpClient, params),
    initialData: initialState,
  })

  return {
    rooms: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh: () => {
      void refetch()
    },
  }
}

export function useCreateRoom(
  onSettled?: (
    vars: CreateRoomRequest,
    res: ActionState<CreateRoomRequest, Room>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-room']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateRoomRequest) => createRoomAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: ROOMS_KEY })
      }
      if (!onSettled) return
      if (data) onSettled(variables, data)
      if (error) {
        onSettled(variables, {
          error: { status: 500, title: 'Internal error', detail: `${error}` },
        })
      }
    },
  })

  const pendingCreation = useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: (m) => m.state.variables as CreateRoomRequest,
  })

  return {
    createRoom: (args: CreateRoomRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}
