'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import type { Course } from '@/lib/courses/course.types'
import { useCourse } from '@/lib/courses/courses.hook'
import type { Term } from '@/lib/terms/term.types'
import { useTerm } from '@/lib/terms/terms.hook'
import { createQueryString } from '@/lib/utils'
import CoursesCombobox from '../courses/courses-combobox'
import TermsCombobox from '../terms/terms-combobox'
import { Button } from '../ui/button'
import { Field, FieldGroup, FieldLabel, FieldSet } from '../ui/field'

type CourseOfferingFilterValues = {
  termId?: string
  courseId?: string
}

type CourseOfferingFilterFormProps = {
  onComplete?: () => void
}

export function getCourseOfferingFilterParams(
  searchParams: ReadonlyURLSearchParams,
) {
  const termId = searchParams.get('termId') || undefined
  const courseId = searchParams.get('courseId') || undefined

  return {
    termId,
    courseId,
    activeFilterCount: Number(Boolean(termId)) + Number(Boolean(courseId)),
  }
}

/**
 * Pure filter form for filtering course offerings by term and course.
 */
export default function CourseOfferingFilterForm({
  onComplete,
}: CourseOfferingFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { termId: initialTermId, courseId: initialCourseId } =
    getCourseOfferingFilterParams(searchParams)

  const [selectedTerm, setSelectedTerm] = useState<Term | null | undefined>(
    undefined,
  )
  const [selectedCourse, setSelectedCourse] = useState<
    Course | null | undefined
  >(undefined)

  const { term: initialTerm, isLoading: isLoadingInitialTerm } =
    useTerm(initialTermId)
  const { course: initialCourse, isLoading: isLoadingInitialCourse } =
    useCourse(initialCourseId)

  const { handleSubmit, control } = useForm<CourseOfferingFilterValues>({
    defaultValues: {
      termId: initialTermId,
      courseId: initialCourseId,
    },
  })

  const comboboxTerm =
    selectedTerm !== undefined
      ? selectedTerm
      : initialTermId
        ? initialTerm
        : null
  const comboboxCourse =
    selectedCourse !== undefined
      ? selectedCourse
      : initialCourseId
        ? initialCourse
        : null

  const onSubmit = (values: CourseOfferingFilterValues) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'termId', value: values.termId || undefined },
      { key: 'courseId', value: values.courseId || undefined },
    ])
    router.push(`/dashboard/course-offerings?${newSearchParams}`)
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'termId', value: undefined },
      { key: 'courseId', value: undefined },
    ])
    router.push(`/dashboard/course-offerings?${newSearchParams}`)
    onComplete?.()
  }

  return (
    <FieldSet data-testid="CourseOfferingFilterForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="Pilih semester">Semester</FieldLabel>
            <Controller
              name="termId"
              control={control}
              render={({ field }) => (
                <TermsCombobox
                  value={comboboxTerm}
                  isLoading={Boolean(initialTermId) && isLoadingInitialTerm}
                  onValueChange={(term) => {
                    setSelectedTerm(term ?? null)
                    field.onChange(term?.id ?? undefined)
                  }}
                />
              )}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="Pilih mata kuliah">Mata Kuliah</FieldLabel>
            <Controller
              name="courseId"
              control={control}
              render={({ field }) => (
                <CoursesCombobox
                  value={comboboxCourse}
                  isLoading={Boolean(initialCourseId) && isLoadingInitialCourse}
                  onValueChange={(course) => {
                    setSelectedCourse(course ?? null)
                    field.onChange(course?.id ?? undefined)
                  }}
                />
              )}
            />
          </Field>
          <Field orientation="horizontal" className="justify-end gap-2">
            <Button type="button" variant="outline" onClick={onReset}>
              Reset
            </Button>
            <Button type="submit">Terapkan</Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
