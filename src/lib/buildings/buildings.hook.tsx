'use client'

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  BuildingsQueryParams,
  CreateBuildingRequest,
} from './buildings.schema'
import { createBuildingAction, deleteBuildingAction } from './buildings.action'
import {
  getBuildingsQuery,
  type GetBuildingsQueryResult,
} from './buildings.query'
import httpClient from '../common/http-client/http-client.browser'
import type { ActionState } from '../common/types'
import type { Building } from './building.types'

const BUILDINGS_KEY = ['buildings'] as const

export function useBuildings(
  initialState?: GetBuildingsQueryResult,
  params?: BuildingsQueryParams,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...BUILDINGS_KEY, params] : BUILDINGS_KEY,
    queryFn: () => getBuildingsQuery(httpClient, params),
    initialData: initialState,
  })

  return {
    buildings: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh: () => {
      void refetch()
    },
  }
}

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

export function useDeleteBuilding(
  onSettled?: (vars: Building, res: ActionState<string, boolean>) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['delete-building']

  const mutation = useMutation({
    mutationKey,
    mutationFn: (building: Building) => deleteBuildingAction(building.id),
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

  const pendingDeletion = useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: (m) => m.state.variables as Building,
  })

  return {
    deleteBuilding: (building: Building) => {
      mutation.mutate(building)
    },
    pendingDeletion,
  }
}
