'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import type { Building } from '@/lib/buildings/building.types'
import { useBuilding } from '@/lib/buildings/buildings.hook'
import { RoomType } from '@/lib/rooms/room.types'
import { createQueryString } from '@/lib/utils'
import BuildingsCombobox from '../buildings/buildings-combobox'
import { Button } from '../ui/button'
import { Field, FieldGroup, FieldLabel, FieldSet } from '../ui/field'
import RoomTypeSelector from './room-type-selector'

type RoomFilterValues = {
  buildingId?: string
  type?: RoomType
}

type RoomFilterFormProps = {
  onComplete?: () => void
}

export function getRoomFilterParams(searchParams: ReadonlyURLSearchParams) {
  const buildingId = searchParams.get('buildingId') || undefined
  const typeParam = searchParams.get('type')
  const type = Object.values(RoomType).includes(typeParam as RoomType)
    ? (typeParam as RoomType)
    : undefined

  return {
    buildingId,
    type,
    activeFilterCount: Number(Boolean(buildingId)) + Number(Boolean(type)),
  }
}

/**
 * Pure filter form for filtering rooms by building and room type.
 */
export default function RoomFilterForm({ onComplete }: RoomFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { buildingId: initialBuildingId, type: initialType } =
    getRoomFilterParams(searchParams)

  const [selectedBuilding, setSelectedBuilding] = useState<
    Building | null | undefined
  >(undefined)

  const { building: initialBuilding, isLoading: isLoadingInitialBuilding } =
    useBuilding(initialBuildingId)

  const { handleSubmit, control } = useForm<RoomFilterValues>({
    defaultValues: {
      buildingId: initialBuildingId,
      type: initialType,
    },
  })

  const comboboxBuilding =
    selectedBuilding !== undefined
      ? selectedBuilding
      : initialBuildingId
        ? initialBuilding
        : null

  const onSubmit = (values: RoomFilterValues) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'buildingId', value: values.buildingId || undefined },
      { key: 'type', value: values.type || undefined },
    ])
    router.push(`/dashboard/rooms?${newSearchParams}`)
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'buildingId', value: undefined },
      { key: 'type', value: undefined },
    ])
    router.push(`/dashboard/rooms?${newSearchParams}`)
    onComplete?.()
  }

  return (
    <FieldSet data-testid="RoomFilterForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="Pilih gedung">Gedung</FieldLabel>
            <Controller
              name="buildingId"
              control={control}
              render={({ field }) => (
                <BuildingsCombobox
                  value={comboboxBuilding}
                  isLoading={
                    Boolean(initialBuildingId) && isLoadingInitialBuilding
                  }
                  onValueChange={(building) => {
                    setSelectedBuilding(building ?? null)
                    field.onChange(building?.id ?? undefined)
                  }}
                />
              )}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="filter-room-type">Jenis Ruangan</FieldLabel>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <RoomTypeSelector
                  id="filter-room-type"
                  allowEmpty
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            />
          </Field>
          <Field orientation="horizontal" className="justify-end gap-2">
            <Button type="button" variant="outline" onClick={onReset}>
              Reset
            </Button>
            <Button type="submit">Terapkan</Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
