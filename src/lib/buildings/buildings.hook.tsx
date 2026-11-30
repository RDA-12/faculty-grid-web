'use client'

import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import type { CreateBuildingRequest } from './buildings.schema'
import { createBuildingAction } from './buildings.action'
import type { ActionState } from '../common/types'
import type { Building } from './building.types'

const BUILDINGS_KEY = ['buildings'] as const

export function useCreateBuilding(
  onSettled?: (
    vars: CreateBuildingRequest,
    res: ActionState<CreateBuildingRequest, Building>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['create-building']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (args: CreateBuildingRequest) => createBuildingAction(args),
    onSettled: async (data, error, variables) => {
      if (data && !data.error) {
        await queryClient.invalidateQueries({ queryKey: BUILDINGS_KEY })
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
    select: (m) => m.state.variables as CreateBuildingRequest,
  })

  return {
    createBuilding: (args: CreateBuildingRequest) => {
      mutation.mutate(args)
    },
    pendingCreation,
  }
}
