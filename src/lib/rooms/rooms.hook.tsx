'use client'

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  CreateRoomRequest,
  RoomsQueryParams,
  UpdateRoomRequest,
} from './rooms.schema'
import {
  createRoomAction,
  deleteRoomAction,
  updateRoomAction,
} from './rooms.action'
import { getRoomsQuery, type GetRoomsQueryResult } from './rooms.query'
import httpClient from '../common/http-client/http-client.browser'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { Room } from './room.types'

const ROOMS_KEY = ['rooms'] as const

export function useRooms(
  initialState?: GetRoomsQueryResult,
  params?: RoomsQueryParams,
  options?: QueryHookOptions<PaginatedData<Room>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...ROOMS_KEY, params] : ROOMS_KEY,
    queryFn: () => getRoomsQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    rooms: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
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

export function useDeleteRoom(
  onSettled?: (vars: Room, res: ActionState<string, boolean>) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-room']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (room: Room) => deleteRoomAction(room.id),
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

  const pendingDeletion = useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: (m) => m.state.variables as Room,
  })

  return {
    deleteRoom: (room: Room) => {
      mutation.mutate(room)
    },
    pendingDeletion,
  }
}

export type UpdateRoomVariables = {
  id: string
  data: UpdateRoomRequest
}

export function useUpdateRoom(
  onSettled?: (
    vars: UpdateRoomVariables,
    res: ActionState<UpdateRoomRequest, Room>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['update-room']

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ id, data }: UpdateRoomVariables) =>
      updateRoomAction(id, data),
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

  const pendingUpdate = useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: (m) => m.state.variables as UpdateRoomVariables,
  })

  return {
    updateRoom: (id: string, data: UpdateRoomRequest) => {
      mutation.mutate({ id, data })
    },
    pendingUpdate,
  }
}
