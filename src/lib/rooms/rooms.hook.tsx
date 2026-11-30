'use client'

import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import type { CreateRoomRequest } from './rooms.schema'
import { createRoomAction } from './rooms.action'
import type { ActionState } from '../common/types'
import type { Room } from './room.types'

const ROOMS_KEY = ['rooms'] as const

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
