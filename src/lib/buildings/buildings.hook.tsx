'use client'

import { useCallback } from 'react'
import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type {
  BuildingsQueryParams,
  CreateBuildingRequest,
  UpdateBuildingRequest,
} from './buildings.schema'
import {
  createBuildingAction,
  deleteBuildingAction,
  updateBuildingAction,
} from './buildings.action'
import {
  getBuildingByIdQuery,
  getBuildingsQuery,
  type GetBuildingsQueryResult,
} from './buildings.query'
import httpClient from '../common/http-client/http-client.browser'
import type { PaginatedData } from '../common/pagination'
import type { ActionState } from '../common/types'
import {
  useQueryResultEffect,
  type QueryHookOptions,
} from '../common/use-query-result'
import type { Building } from './building.types'

const BUILDINGS_KEY = ['buildings'] as const

export function useBuildings(
  initialState?: GetBuildingsQueryResult,
  params?: BuildingsQueryParams,
  options?: QueryHookOptions<PaginatedData<Building>>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: params ? [...BUILDINGS_KEY, params] : BUILDINGS_KEY,
    queryFn: () => getBuildingsQuery(httpClient, params),
    initialData: initialState,
  })

  const refresh = () => {
    void refetch()
  }

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    buildings: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
  }
}

export function useBuilding(
  id?: string | null,
  options?: QueryHookOptions<Building>,
) {
  const { data, isFetching, refetch } = useQuery({
    queryKey: [...BUILDINGS_KEY, id],
    queryFn: () => getBuildingByIdQuery(httpClient, id!),
    enabled: Boolean(id),
  })

  const refresh = useCallback(() => {
    void refetch()
  }, [refetch])

  useQueryResultEffect(data, isFetching, refresh, options?.onResult)

  return {
    building: data?.data ?? null,
    error: isFetching ? null : (data?.error ?? null),
    isLoading: isFetching,
    refresh,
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

export type UpdateBuildingVariables = {
  id: string
  data: UpdateBuildingRequest
}

export function useUpdateBuilding(
  onSettled?: (
    vars: UpdateBuildingVariables,
    res: ActionState<UpdateBuildingRequest, Building>,
  ) => void,
) {
  const queryClient = useQueryClient()
  const mutationKey = ['update-building']

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ id, data }: UpdateBuildingVariables) =>
      updateBuildingAction(id, data),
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

  const pendingUpdate = useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: (m) => m.state.variables as UpdateBuildingVariables,
  })

  return {
    updateBuilding: (id: string, data: UpdateBuildingRequest) => {
      mutation.mutate({ id, data })
    },
    pendingUpdate,
  }
}
