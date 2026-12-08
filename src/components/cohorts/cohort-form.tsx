'use client'

import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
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
import { useCreateCohort } from '@/lib/cohorts/cohorts.hook'
import {
  CreateCohortSchema,
  type CreateCohortRequest,
} from '@/lib/cohorts/cohorts.schema'
import CohortStatusSelector from './cohort-status-selector'

/**
 * Creates Fieldset consists of Fields to create cohort
 */
export default function CohortForm() {
  const { createCohort, pendingCreation } = useCreateCohort((_args, data) => {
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
  } = useForm<CreateCohortRequest>({
    resolver: zodResolver(CreateCohortSchema),
    defaultValues: {
      name: '',
      entryYear: undefined,
      status: undefined,
    },
  })

  const isPending = pendingCreation.length > 0

  const onSubmit = (data: CreateCohortRequest) => {
    createCohort(data)
  }

  return (
    <FieldSet data-testid="CohortForm">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Nama Angkatan</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Angkatan 2026"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="entryYear">Tahun Masuk</FieldLabel>
            <Input
              id="entryYear"
              type="number"
              min={1900}
              max={2100}
              aria-invalid={!!errors?.entryYear}
              placeholder="2026"
              {...register('entryYear', { valueAsNumber: true })}
            />
            {errors?.entryYear && (
              <FieldError>{errors.entryYear?.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="status">Status</FieldLabel>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <CohortStatusSelector
                  id="status"
                  value={field.value ?? undefined}
                  onValueChange={field.onChange}
                  aria-invalid={!!errors?.status}
                />
              )}
            />
            {errors?.status && (
              <FieldError>{errors.status?.message}</FieldError>
            )}
          </Field>
          <Field>
            <Button type="submit" disabled={isPending} icon-data="inline-left">
              {isPending && <Spinner />}
              Buat angkatan
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
