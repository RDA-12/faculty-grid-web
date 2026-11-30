'use client'

import { useForm, Controller } from 'react-hook-form'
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
import { useCreateRank, useUpdateRank } from '@/lib/rank/rank.hook'
import {
  CreateRankSchema,
  UpdateRankSchema,
  type CreateRankRequest,
} from '@/lib/rank/rank.schema'
import type { Rank } from '@/lib/rank/rank.types'
import { toast } from 'sonner'
import RankTypeSelector from './rank-type-selector'

type RankFormProps = {
  initialData?: Rank
}

/**
 * Creates Fieldset consists of Fields to create or update rank
 */
export default function RankForm({ initialData }: RankFormProps) {
  const isUpdateMode = Boolean(initialData)
  const { createRank, pendingCreation } = useCreateRank((_args, data) => {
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
  const { updateRank, pendingUpdate } = useUpdateRank((_args, data) => {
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
  } = useForm<CreateRankRequest>({
    resolver: zodResolver(isUpdateMode ? UpdateRankSchema : CreateRankSchema),
    defaultValues: {
      name: initialData?.name ?? '',
      shortName: initialData?.shortName ?? '',
      type: initialData?.type ?? undefined,
    },
  })

  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0

  const onSubmit = (data: CreateRankRequest) => {
    if (initialData) {
      updateRank(initialData.id, data)
    } else {
      createRank(data)
    }
  }

  return (
    <FieldSet data-testid="RankForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="type">Jenis Pangkat/Golongan</FieldLabel>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <RankTypeSelector
                  value={field.value ?? undefined}
                  onValueChange={field.onChange}
                />
              )}
            />
            {errors?.type && <FieldError>{errors.type?.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="name">Nama Pangkat/Golongan</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Penata Muda Tingkat 1 III/a"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="shortName">Singkatan</FieldLabel>
            <Input
              id="shortName"
              aria-invalid={!!errors?.shortName}
              placeholder="Penda Tk. 1 III/a"
              {...register('shortName')}
            />
            {errors?.shortName && (
              <FieldError>{errors.shortName?.message}</FieldError>
            )}
          </Field>
          <Field>
            <Button type="submit" disabled={isPending} icon-data="inline-left">
              {isPending && <Spinner />}
              {isUpdateMode
                ? 'Perbarui pangkat/golongan'
                : 'Buat pangkat/golongan'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
