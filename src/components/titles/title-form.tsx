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
import { useCreateTitle, useUpdateTitle } from '@/lib/titles/titles.hook'
import {
  CreateTitleSchema,
  UpdateTitleSchema,
  type CreateTitleRequest,
} from '@/lib/titles/titles.schema'
import type { Title } from '@/lib/titles/titles.types'
import { toast } from 'sonner'
import TitleScopeSelector from './title-scope-selector'

type TitleFormProps = {
  initialData?: Title
}

/**
 * Creates Fieldset consists of Fields to create or update title
 */
export default function TitleForm({ initialData }: TitleFormProps) {
  const isUpdateMode = Boolean(initialData)
  const { createTitle, pendingCreation } = useCreateTitle((_args, data) => {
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
  const { updateTitle, pendingUpdate } = useUpdateTitle((_args, data) => {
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
  } = useForm<CreateTitleRequest>({
    resolver: zodResolver(isUpdateMode ? UpdateTitleSchema : CreateTitleSchema),
    defaultValues: {
      name: initialData?.name ?? '',
      scope: initialData?.scope ?? undefined,
    },
  })

  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0

  const onSubmit = (data: CreateTitleRequest) => {
    if (initialData) {
      updateTitle(initialData.id, data)
    } else {
      createTitle(data)
    }
  }

  return (
    <FieldSet data-testid="TitleForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="scope">Lingkup Jabatan</FieldLabel>
            <Controller
              name="scope"
              control={control}
              render={({ field }) => (
                <TitleScopeSelector
                  value={field.value ?? undefined}
                  onValueChange={field.onChange}
                />
              )}
            />
            {errors?.scope && <FieldError>{errors.scope?.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="name">Nama Jabatan</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Dekan"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <Button type="submit" disabled={isPending} icon-data="inline-left">
              {isPending && <Spinner />}
              {isUpdateMode ? 'Perbarui jabatan' : 'Buat jabatan'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
