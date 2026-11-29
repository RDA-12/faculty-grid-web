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
  useCreateFaculty,
  useUpdateFaculty,
} from '@/lib/faculties/faculties.hook'
import {
  CreateFacultySchema,
  UpdateFacultySchema,
  type CreateFacultyRequest,
} from '@/lib/faculties/faculties.schema'
import type { Faculty } from '@/lib/faculties/faculty.types'
import { toast } from 'sonner'

type FacultyFormProps = {
  initialData?: Faculty
}

/**
 * Creates Fieldset consists of Fields to create or update faculty
 */
export default function FacultyForm({ initialData }: FacultyFormProps) {
  const isUpdateMode = Boolean(initialData)
  const { createFaculty, pendingCreation } = useCreateFaculty((_args, data) => {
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
  const { updateFaculty, pendingUpdate } = useUpdateFaculty((_args, data) => {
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
  } = useForm<CreateFacultyRequest>({
    resolver: zodResolver(
      isUpdateMode ? UpdateFacultySchema : CreateFacultySchema,
    ),
    defaultValues: {
      name: initialData?.name ?? '',
    },
  })

  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0

  const onSubmit = (data: CreateFacultyRequest) => {
    if (initialData) {
      updateFaculty(initialData.id, data)
    } else {
      createFaculty(data)
    }
  }

  return (
    <FieldSet data-testid="FacultyForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Nama Fakultas</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Fakultas Teknik"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <Button type="submit" disabled={isPending} icon-data="inline-left">
              {isPending && <Spinner />}
              {isUpdateMode ? 'Perbarui fakultas' : 'Buat fakultas'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
