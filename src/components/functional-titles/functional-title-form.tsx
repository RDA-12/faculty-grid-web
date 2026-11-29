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
  useCreateFunctionalTitle,
  useUpdateFunctionalTitle,
} from '@/lib/functional-titles/functional-titles.hook'
import {
  CreateFunctionalTitleSchema,
  UpdateFunctionalTitleSchema,
  type CreateFunctionalTitleRequest,
} from '@/lib/functional-titles/functional-titles.schema'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import { toast } from 'sonner'

type FunctionalTitleFormProps = {
  initialData?: FunctionalTitle
}

/**
 * Creates Fieldset consists of Fields to create or update functional title
 */
export default function FunctionalTitleForm({
  initialData,
}: FunctionalTitleFormProps) {
  const isUpdateMode = Boolean(initialData)
  const { createFunctionalTitle, pendingCreation } = useCreateFunctionalTitle(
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
  const { updateFunctionalTitle, pendingUpdate } = useUpdateFunctionalTitle(
    (_args, data) => {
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
    },
  )
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateFunctionalTitleRequest>({
    resolver: zodResolver(
      isUpdateMode ? UpdateFunctionalTitleSchema : CreateFunctionalTitleSchema,
    ),
    defaultValues: {
      name: initialData?.name ?? '',
    },
  })

  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0

  const onSubmit = (data: CreateFunctionalTitleRequest) => {
    if (initialData) {
      updateFunctionalTitle(initialData.id, data)
    } else {
      createFunctionalTitle(data)
    }
  }

  return (
    <FieldSet data-testid="FunctionalTitleForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Nama Jabatan Fungsional</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Lektor"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <Button type="submit" disabled={isPending} icon-data="inline-left">
              {isPending && <Spinner />}
              {isUpdateMode
                ? 'Perbarui jabatan fungsional'
                : 'Buat jabatan fungsional'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
