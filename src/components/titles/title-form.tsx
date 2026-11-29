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
import { useCreateTitle } from '@/lib/titles/titles.hook'
import {
  CreateTitleSchema,
  type CreateTitleRequest,
} from '@/lib/titles/titles.schema'
import { toast } from 'sonner'
import TitleScopeSelector from './title-scope-selector'

/**
 * Creates Fieldset consists of Fields to create new title
 */
export default function TitleForm() {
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
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateTitleRequest>({
    resolver: zodResolver(CreateTitleSchema),
    defaultValues: {
      name: '',
      scope: undefined,
    },
  })

  return (
    <FieldSet data-testid="TitleForm">
      <form onSubmit={handleSubmit(createTitle)}>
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
            <Button
              type="submit"
              disabled={pendingCreation.length > 0}
              icon-data="inline-left"
            >
              {pendingCreation.length > 0 && <Spinner />}
              Buat jabatan
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
