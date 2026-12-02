'use client'

import { useEffect, useState } from 'react'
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
import {
  useCreateCourseOffering,
  useUpdateCourseOffering,
} from '@/lib/course-offerings/course-offerings.hook'
import {
  CreateCourseOfferingSchema,
  UpdateCourseOfferingSchema,
  type CreateCourseOfferingRequest,
} from '@/lib/course-offerings/course-offerings.schema'
import type { CourseOffering } from '@/lib/course-offerings/course-offering.types'
import { useTerm } from '@/lib/terms/terms.hook'
import type { Term } from '@/lib/terms/term.types'
import { useCourse } from '@/lib/courses/courses.hook'
import type { Course } from '@/lib/courses/course.types'
import TermsCombobox from '../terms/terms-combobox'
import CoursesCombobox from '../courses/courses-combobox'

type CourseOfferingFormProps = {
  initialData?: CourseOffering
}

/**
 * Creates Fieldset consists of Fields to create or update course offering
 */
export default function CourseOfferingForm({
  initialData,
}: CourseOfferingFormProps) {
  const isUpdateMode = Boolean(initialData)
  const [selectedTerm, setSelectedTerm] = useState<Term | null | undefined>(
    undefined,
  )
  const [selectedCourse, setSelectedCourse] = useState<
    Course | null | undefined
  >(undefined)

  const {
    term: initialTerm,
    error: initialTermError,
    isLoading: isLoadingInitialTerm,
    refresh: refreshInitialTerm,
  } = useTerm(initialData?.termId)

  const {
    course: initialCourse,
    error: initialCourseError,
    isLoading: isLoadingInitialCourse,
    refresh: refreshInitialCourse,
  } = useCourse(initialData?.courseId)

  useEffect(() => {
    if (!initialTermError) return
    toast.error(initialTermError.title, {
      description: initialTermError.detail,
      duration: Infinity,
      position: 'top-center',
      action: {
        label: 'Coba lagi',
        onClick: () => {
          refreshInitialTerm()
        },
      },
    })
  }, [initialTermError, refreshInitialTerm])

  useEffect(() => {
    if (!initialCourseError) return
    toast.error(initialCourseError.title, {
      description: initialCourseError.detail,
      duration: Infinity,
      position: 'top-center',
      action: {
        label: 'Coba lagi',
        onClick: () => {
          refreshInitialCourse()
        },
      },
    })
  }, [initialCourseError, refreshInitialCourse])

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

  const { updateCourseOffering, pendingUpdate } = useUpdateCourseOffering(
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
    control,
    formState: { errors },
  } = useForm<CreateCourseOfferingRequest>({
    resolver: zodResolver(
      isUpdateMode ? UpdateCourseOfferingSchema : CreateCourseOfferingSchema,
    ),
    defaultValues: {
      termId: initialData?.termId ?? '',
      courseId: initialData?.courseId ?? '',
      name: initialData?.name ?? '',
    },
  })

  const comboboxTerm =
    selectedTerm !== undefined
      ? selectedTerm
      : isUpdateMode
        ? initialTerm
        : null
  const comboboxCourse =
    selectedCourse !== undefined
      ? selectedCourse
      : isUpdateMode
        ? initialCourse
        : null
  const isPending = isUpdateMode
    ? pendingUpdate.length > 0
    : pendingCreation.length > 0
  const isPrefillBlocked =
    isUpdateMode &&
    (isLoadingInitialTerm ||
      isLoadingInitialCourse ||
      (Boolean(initialTermError) && selectedTerm === undefined) ||
      (Boolean(initialCourseError) && selectedCourse === undefined))

  const onSubmit = (data: CreateCourseOfferingRequest) => {
    if (initialData) {
      updateCourseOffering(initialData.id, data)
    } else {
      createCourseOffering(data)
    }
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
                  value={comboboxTerm}
                  isLoading={isUpdateMode && isLoadingInitialTerm}
                  onValueChange={(term) => {
                    setSelectedTerm(term ?? null)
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
                  value={comboboxCourse}
                  isLoading={isUpdateMode && isLoadingInitialCourse}
                  onValueChange={(course) => {
                    setSelectedCourse(course ?? null)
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
            <Button
              type="submit"
              disabled={isPending || isPrefillBlocked}
              icon-data="inline-left"
            >
              {isPending && <Spinner />}
              {isUpdateMode ? 'Perbarui kelas' : 'Buat kelas'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
