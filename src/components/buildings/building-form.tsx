'use client'

import { useForm } from 'react-hook-form'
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
import {
  useCreateBuilding,
  useUpdateBuilding,
} from '@/lib/buildings/buildings.hook'
import {
  CreateBuildingSchema,
  UpdateBuildingSchema,
  type CreateBuildingRequest,
} from '@/lib/buildings/buildings.schema'
import type { Building } from '@/lib/buildings/building.types'
import { toast } from 'sonner'

type BuildingFormProps = {
  initialData?: Building
}

/**
 * Creates Fieldset consists of Fields to create or update building
 */
export default function BuildingForm({ initialData }: BuildingFormProps) {
  const isUpdateMode = Boolean(initialData)
  const { createBuilding, pendingCreation } = useCreateBuilding(
    (_args, data) => {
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
    },
  )
  const { updateBuilding, pendingUpdate } = useUpdateBuilding((_args, data) => {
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
    formState: { errors },
  } = useForm<CreateBuildingRequest>({
    resolver: zodResolver(
      isUpdateMode ? UpdateBuildingSchema : CreateBuildingSchema,
    ),
    defaultValues: {
      name: initialData?.name ?? '',
    },
  })

  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0

  const onSubmit = (data: CreateBuildingRequest) => {
    if (initialData) {
      updateBuilding(initialData.id, data)
    } else {
      createBuilding(data)
    }
  }

  return (
    <FieldSet data-testid="BuildingForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Nama Gedung</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Gedung A"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <Button type="submit" disabled={isPending} icon-data="inline-left">
              {isPending && <Spinner />}
              {isUpdateMode ? 'Perbarui gedung' : 'Buat gedung'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
