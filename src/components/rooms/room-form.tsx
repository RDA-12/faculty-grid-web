'use client'

import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from '../ui/field'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Spinner } from '../ui/spinner'
import { useCreateRoom, useUpdateRoom } from '@/lib/rooms/rooms.hook'
import {
  CreateRoomSchema,
  UpdateRoomSchema,
  type CreateRoomRequest,
} from '@/lib/rooms/rooms.schema'
import type { Room } from '@/lib/rooms/room.types'
import { useBuilding } from '@/lib/buildings/buildings.hook'
import type { Building } from '@/lib/buildings/building.types'
import { toast } from 'sonner'
import BuildingsCombobox from '../buildings/buildings-combobox'
import RoomTypeSelector from './room-type-selector'

type RoomFormProps = {
  initialData?: Room
}

/**
 * Creates Fieldset consists of Fields to create or update room
 */
export default function RoomForm({ initialData }: RoomFormProps) {
  const isUpdateMode = Boolean(initialData)
  const [selectedBuilding, setSelectedBuilding] = useState<
    Building | null | undefined
  >(undefined)

  const {
    building: initialBuilding,
    error: initialBuildingError,
    isLoading: isLoadingInitialBuilding,
    refresh: refreshInitialBuilding,
  } = useBuilding(initialData?.buildingId)

  useEffect(() => {
    if (!initialBuildingError) return
    toast.error(initialBuildingError.title, {
      description: initialBuildingError.detail,
      duration: Infinity,
      position: 'top-center',
      action: {
        label: 'Coba lagi',
        onClick: () => {
          refreshInitialBuilding()
        },
      },
    })
  }, [initialBuildingError, refreshInitialBuilding])

  const { createRoom, pendingCreation } = useCreateRoom((_args, data) => {
    if (data.error) {
      toast.error(data.error.title, {
        description: data.error.detail,
        duration: Infinity,
        position: 'top-center',
      })
    }
    if (data.data) {
      toast.success(`${data.data.name} berhasil dibuat`, {
        duration: Infinity,
        position: 'top-center',
      })
    }
  })

  const { updateRoom, pendingUpdate } = useUpdateRoom((_args, data) => {
    if (data.error) {
      toast.error(data.error.title, {
        description: data.error.detail,
        duration: Infinity,
        position: 'top-center',
      })
    }
    if (data.data) {
      toast.success(`${data.data.name} berhasil diperbarui`, {
        duration: Infinity,
        position: 'top-center',
      })
    }
  })

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateRoomRequest>({
    resolver: zodResolver(isUpdateMode ? UpdateRoomSchema : CreateRoomSchema),
    defaultValues: {
      buildingId: initialData?.buildingId ?? '',
      name: initialData?.name ?? '',
      type: initialData?.type ?? undefined,
    },
  })

  const comboboxBuilding =
    selectedBuilding !== undefined
      ? selectedBuilding
      : isUpdateMode
        ? initialBuilding
        : null
  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0
  const isPrefillBlocked =
    isUpdateMode &&
    (isLoadingInitialBuilding ||
      (Boolean(initialBuildingError) && selectedBuilding === undefined))

  const onSubmit = (data: CreateRoomRequest) => {
    if (initialData) {
      updateRoom(initialData.id, data)
    } else {
      createRoom(data)
    }
  }

  return (
    <FieldSet data-testid="RoomForm">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="Pilih gedung">Gedung</FieldLabel>
            <Controller
              name="buildingId"
              control={control}
              render={({ field }) => (
                <BuildingsCombobox
                  value={comboboxBuilding}
                  isLoading={isUpdateMode && isLoadingInitialBuilding}
                  onValueChange={(building) => {
                    setSelectedBuilding(building ?? null)
                    field.onChange(building?.id ?? '')
                  }}
                />
              )}
            />
            {errors?.buildingId && (
              <FieldError>{errors.buildingId?.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="name">Nama Ruangan</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Ruang 101"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="type">Jenis Ruangan</FieldLabel>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <RoomTypeSelector
                  id="type"
                  value={field.value ?? undefined}
                  onValueChange={field.onChange}
                />
              )}
            />
            {errors?.type && <FieldError>{errors.type?.message}</FieldError>}
          </Field>
          <Field>
            <Button
              type="submit"
              disabled={isPending || isPrefillBlocked}
              icon-data="inline-left"
            >
              {isPending && <Spinner />}
              {isUpdateMode ? 'Perbarui ruangan' : 'Buat ruangan'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
