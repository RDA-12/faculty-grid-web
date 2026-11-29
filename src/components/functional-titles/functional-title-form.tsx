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
import { useCreateFunctionalTitle } from '@/lib/functional-titles/functional-titles.hook'
import {
  CreateFunctionalTitleSchema,
  type CreateFunctionalTitleRequest,
} from '@/lib/functional-titles/functional-titles.schema'
import { toast } from 'sonner'

/**
 * Creates Fieldset consists of Fields to create new functional title
 */
export default function FunctionalTitleForm() {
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
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateFunctionalTitleRequest>({
    resolver: zodResolver(CreateFunctionalTitleSchema),
    defaultValues: {
      name: '',
    },
  })

  return (
    <FieldSet data-testid="FunctionalTitleForm">
      <form onSubmit={handleSubmit(createFunctionalTitle)}>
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
            <Button
              type="submit"
              disabled={pendingCreation.length > 0}
              icon-data="inline-left"
            >
              {pendingCreation.length > 0 && <Spinner />}
              Buat jabatan fungsional
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
