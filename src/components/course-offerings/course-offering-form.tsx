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
import { useCreateCourseOffering } from '@/lib/course-offerings/course-offerings.hook'
import {
  CreateCourseOfferingSchema,
  type CreateCourseOfferingRequest,
} from '@/lib/course-offerings/course-offerings.schema'
import TermsCombobox from '../terms/terms-combobox'
import CoursesCombobox from '../courses/courses-combobox'

/**
 * Creates Fieldset consists of Fields to create course offering
 */
export default function CourseOfferingForm() {
  const { createCourseOffering, pendingCreation } = useCreateCourseOffering(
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
    control,
    formState: { errors },
  } = useForm<CreateCourseOfferingRequest>({
    resolver: zodResolver(CreateCourseOfferingSchema),
    defaultValues: {
      termId: '',
      courseId: '',
      name: '',
    },
  })

  const isPending = pendingCreation.length > 0

  const onSubmit = (data: CreateCourseOfferingRequest) => {
    createCourseOffering(data)
  }

  return (
    <FieldSet data-testid="CourseOfferingForm">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="Pilih semester">Semester</FieldLabel>
            <Controller
              name="termId"
              control={control}
              render={({ field }) => (
                <TermsCombobox
                  onValueChange={(term) => {
                    field.onChange(term?.id ?? '')
                  }}
                />
              )}
            />
            {errors?.termId && (
              <FieldError>{errors.termId?.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="Pilih mata kuliah">Mata Kuliah</FieldLabel>
            <Controller
              name="courseId"
              control={control}
              render={({ field }) => (
                <CoursesCombobox
                  onValueChange={(course) => {
                    field.onChange(course?.id ?? '')
                  }}
                />
              )}
            />
            {errors?.courseId && (
              <FieldError>{errors.courseId?.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="name">Nama Kelas</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Kelas A"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <Button type="submit" disabled={isPending} icon-data="inline-left">
              {isPending && <Spinner />}
              Buat kelas
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
