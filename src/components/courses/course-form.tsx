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
import { useCreateCourse } from '@/lib/courses/courses.hook'
import {
  CreateCourseSchema,
  type CreateCourseRequest,
} from '@/lib/courses/courses.schema'
import { toast } from 'sonner'
import ProgramsCombobox from '../programs/programs-combobox'
import CourseTypeSelector from './course-type-selector'

/**
 * Creates Fieldset consists of Fields to create new course
 */
export default function CourseForm() {
  const { createCourse, pendingCreation } = useCreateCourse((_args, data) => {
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
  } = useForm<CreateCourseRequest>({
    resolver: zodResolver(CreateCourseSchema),
    defaultValues: {
      programId: '',
      code: '',
      name: '',
      credits: undefined,
      semester: undefined,
      courseType: undefined,
    },
  })

  return (
    <FieldSet data-testid="CourseForm">
      <form noValidate onSubmit={handleSubmit(createCourse)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="Pilih program studi">Program Studi</FieldLabel>
            <Controller
              name="programId"
              control={control}
              render={({ field }) => (
                <ProgramsCombobox
                  onValueChange={(program) => {
                    field.onChange(program?.id ?? '')
                  }}
                />
              )}
            />
            {errors?.programId && (
              <FieldError>{errors.programId?.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="code">Kode Mata Kuliah</FieldLabel>
            <Input
              id="code"
              aria-invalid={!!errors?.code}
              placeholder="IF101"
              {...register('code')}
            />
            {errors?.code && <FieldError>{errors.code?.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="name">Nama Mata Kuliah</FieldLabel>
            <Input
              id="name"
              aria-invalid={!!errors?.name}
              placeholder="Algoritma dan Pemrograman"
              {...register('name')}
            />
            {errors?.name && <FieldError>{errors.name?.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="credits">SKS</FieldLabel>
            <Input
              id="credits"
              type="number"
              min={1}
              aria-invalid={!!errors?.credits}
              placeholder="3"
              {...register('credits', { valueAsNumber: true })}
            />
            {errors?.credits && (
              <FieldError>{errors.credits?.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="semester">Semester</FieldLabel>
            <Input
              id="semester"
              type="number"
              min={1}
              max={16}
              aria-invalid={!!errors?.semester}
              placeholder="1"
              {...register('semester', { valueAsNumber: true })}
            />
            {errors?.semester && (
              <FieldError>{errors.semester?.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="courseType">Jenis Mata Kuliah</FieldLabel>
            <Controller
              name="courseType"
              control={control}
              render={({ field }) => (
                <CourseTypeSelector
                  id="courseType"
                  value={field.value ?? undefined}
                  onValueChange={field.onChange}
                />
              )}
            />
            {errors?.courseType && (
              <FieldError>{errors.courseType?.message}</FieldError>
            )}
          </Field>
          <Field>
            <Button
              type="submit"
              disabled={pendingCreation.length > 0}
              icon-data="inline-left"
            >
              {pendingCreation.length > 0 && <Spinner />}
              Buat mata kuliah
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
