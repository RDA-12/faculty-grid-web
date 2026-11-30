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
import { useCreateBuilding } from '@/lib/buildings/buildings.hook'
import {
  CreateBuildingSchema,
  type CreateBuildingRequest,
} from '@/lib/buildings/buildings.schema'
import { toast } from 'sonner'

/**
 * Creates Fieldset consists of Fields to create building
 */
export default function BuildingForm() {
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
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateBuildingRequest>({
    resolver: zodResolver(CreateBuildingSchema),
    defaultValues: {
      name: '',
    },
  })

  const isPending = pendingCreation.length > 0

  const onSubmit = (data: CreateBuildingRequest) => {
    createBuilding(data)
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
              Buat gedung
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
