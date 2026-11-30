'use client'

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
import { useCreateRoom } from '@/lib/rooms/rooms.hook'
import {
  CreateRoomSchema,
  type CreateRoomRequest,
} from '@/lib/rooms/rooms.schema'
import { toast } from 'sonner'
import BuildingsCombobox from '../buildings/buildings-combobox'
import RoomTypeSelector from './room-type-selector'

/**
 * Creates Fieldset consists of Fields to create room
 */
export default function RoomForm() {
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

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateRoomRequest>({
    resolver: zodResolver(CreateRoomSchema),
    defaultValues: {
      buildingId: '',
      name: '',
      type: undefined,
    },
  })

  const isPending = pendingCreation.length > 0

  const onSubmit = (data: CreateRoomRequest) => {
    createRoom(data)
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
                  onValueChange={(building) => {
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
            <Button type="submit" disabled={isPending} icon-data="inline-left">
              {isPending && <Spinner />}
              Buat ruangan
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
