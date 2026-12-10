'use client'

import { useState } from 'react'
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
import { useCreateCourse, useUpdateCourse } from '@/lib/courses/courses.hook'
import {
  CreateCourseSchema,
  UpdateCourseSchema,
  type CreateCourseRequest,
} from '@/lib/courses/courses.schema'
import type { Course } from '@/lib/courses/course.types'
import { useProgram } from '@/lib/programs/programs.hook'
import type { Program } from '@/lib/programs/program.types'
import { toast } from 'sonner'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import ProgramsCombobox from '../programs/programs-combobox'
import CourseTypeSelector from './course-type-selector'
import CourseDeliveryTypeSelector from './course-delivery-type-selector'

type CourseFormProps = {
  initialData?: Course
}

/**
 * Creates Fieldset consists of Fields to create or update course
 */
export default function CourseForm({ initialData }: CourseFormProps) {
  const isUpdateMode = Boolean(initialData)
  const { scope } = useDashboardScope()
  const lockedProgramId = scope.type === 'program' ? scope.programId : undefined
  const isProgramLocked = Boolean(lockedProgramId)
  const effectiveProgramId = lockedProgramId ?? initialData?.programId
  const [selectedProgram, setSelectedProgram] = useState<
    Program | null | undefined
  >(undefined)

  const {
    program: initialProgram,
    error: initialProgramError,
    isLoading: isLoadingInitialProgram,
  } = useProgram(effectiveProgramId, {
    onResult: (res, { refresh }) => {
      if (!res.error || !isUpdateMode) return
      toast.error(res.error.title, {
        description: res.error.detail,
        duration: Infinity,
        position: 'top-center',
        action: {
          label: 'Coba lagi',
          onClick: () => {
            refresh()
          },
        },
      })
    },
  })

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

  const { updateCourse, pendingUpdate } = useUpdateCourse((_args, data) => {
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
  } = useForm<CreateCourseRequest>({
    resolver: zodResolver(
      isUpdateMode ? UpdateCourseSchema : CreateCourseSchema,
    ),
    defaultValues: {
      programId: lockedProgramId ?? initialData?.programId ?? '',
      code: initialData?.code ?? '',
      name: initialData?.name ?? '',
      credits: initialData?.credits ?? undefined,
      semester: initialData?.semester ?? undefined,
      courseType: initialData?.courseType ?? undefined,
      deliveryType: initialData?.deliveryType ?? undefined,
    },
  })

  const comboboxProgram =
    selectedProgram !== undefined
      ? selectedProgram
      : isUpdateMode || isProgramLocked
        ? initialProgram
        : null
  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0
  const isPrefillBlocked =
    isUpdateMode &&
    (isLoadingInitialProgram ||
      (Boolean(initialProgramError) && selectedProgram === undefined))

  const onSubmit = (data: CreateCourseRequest) => {
    const payload = lockedProgramId
      ? { ...data, programId: lockedProgramId }
      : data
    if (initialData) {
      updateCourse(initialData.id, payload)
    } else {
      createCourse(payload)
    }
  }

  return (
    <FieldSet data-testid="CourseForm">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="Pilih program studi">Program Studi</FieldLabel>
            <Controller
              name="programId"
              control={control}
              render={({ field }) => (
                <ProgramsCombobox
                  value={comboboxProgram}
                  disabled={isProgramLocked}
                  isLoading={
                    (isUpdateMode || isProgramLocked) && isLoadingInitialProgram
                  }
                  onValueChange={(program) => {
                    setSelectedProgram(program ?? null)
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
            <FieldLabel htmlFor="deliveryType">Metode Perkuliahan</FieldLabel>
            <Controller
              name="deliveryType"
              control={control}
              render={({ field }) => (
                <CourseDeliveryTypeSelector
                  id="deliveryType"
                  value={field.value ?? undefined}
                  onValueChange={field.onChange}
                />
              )}
            />
            {errors?.deliveryType && (
              <FieldError>{errors.deliveryType?.message}</FieldError>
            )}
          </Field>
          <Field>
            <Button
              type="submit"
              disabled={isPending || isPrefillBlocked}
              icon-data="inline-left"
            >
              {isPending && <Spinner />}
              {isUpdateMode ? 'Perbarui mata kuliah' : 'Buat mata kuliah'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
