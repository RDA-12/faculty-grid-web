'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import z from 'zod'
import type { DashboardScope } from '@/lib/common/dashboard-scope'
import { CourseDeliveryType, CourseType } from '@/lib/courses/course.types'
import type { Program } from '@/lib/programs/program.types'
import { useProgram } from '@/lib/programs/programs.hook'
import { createQueryString } from '@/lib/utils'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import ProgramsCombobox from '../programs/programs-combobox'
import { Button } from '../ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from '../ui/field'
import { Input } from '../ui/input'
import CourseDeliveryTypeSelector from './course-delivery-type-selector'
import CourseTypeSelector from './course-type-selector'

const CourseFilterFormSchema = z.object({
  programId: z.string().optional(),
  semester: z
    .string()
    .trim()
    .refine((val) => val === '' || /^-?\d+$/.test(val), {
      error: 'Harus berupa bilangan bulat',
    })
    .refine((val) => val === '' || Number(val) >= 1, {
      error: 'Minimal 1',
    })
    .refine((val) => val === '' || Number(val) <= 16, {
      error: 'Maksimal 16',
    }),
  courseType: z.enum(CourseType).optional(),
  deliveryType: z.enum(CourseDeliveryType).optional(),
})

type CourseFilterFormValues = z.infer<typeof CourseFilterFormSchema>

type CourseFilterFormProps = {
  onComplete?: () => void
}

export function getCourseFilterParams(
  searchParams: ReadonlyURLSearchParams,
  scope: DashboardScope,
) {
  const isProgramScoped = scope.type === 'program'
  const programId = isProgramScoped
    ? undefined
    : searchParams.get('programId') || undefined

  const semesterParam = searchParams.get('semester')
  const semesterNum = semesterParam ? Number(semesterParam) : undefined
  const semester =
    semesterNum !== undefined &&
    Number.isInteger(semesterNum) &&
    semesterNum >= 1 &&
    semesterNum <= 16
      ? semesterNum
      : undefined

  const courseTypeParam = searchParams.get('courseType')
  const courseType = Object.values(CourseType).includes(
    courseTypeParam as CourseType,
  )
    ? (courseTypeParam as CourseType)
    : undefined

  const deliveryTypeParam = searchParams.get('deliveryType')
  const deliveryType = Object.values(CourseDeliveryType).includes(
    deliveryTypeParam as CourseDeliveryType,
  )
    ? (deliveryTypeParam as CourseDeliveryType)
    : undefined

  return {
    programId,
    semester,
    courseType,
    deliveryType,
    activeFilterCount:
      Number(Boolean(programId)) +
      Number(semester !== undefined) +
      Number(Boolean(courseType)) +
      Number(Boolean(deliveryType)),
  }
}

/**
 * Pure filter form for filtering courses by program, semester, course type, and delivery type.
 */
export default function CourseFilterForm({
  onComplete,
}: CourseFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { scope } = useDashboardScope()
  const isProgramScoped = scope.type === 'program'
  const {
    programId: initialProgramId,
    semester: initialSemester,
    courseType: initialCourseType,
    deliveryType: initialDeliveryType,
  } = getCourseFilterParams(searchParams, scope)

  const [selectedProgram, setSelectedProgram] = useState<
    Program | null | undefined
  >(undefined)

  const { program: initialProgram, isLoading: isLoadingInitialProgram } =
    useProgram(!isProgramScoped ? initialProgramId : undefined)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CourseFilterFormValues>({
    resolver: zodResolver(CourseFilterFormSchema),
    defaultValues: {
      programId: initialProgramId,
      semester: initialSemester !== undefined ? String(initialSemester) : '',
      courseType: initialCourseType,
      deliveryType: initialDeliveryType,
    },
  })

  const comboboxProgram =
    selectedProgram !== undefined
      ? selectedProgram
      : initialProgramId
        ? initialProgram
        : null

  const onSubmit = (values: CourseFilterFormValues) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      {
        key: 'programId',
        value: isProgramScoped ? undefined : values.programId || undefined,
      },
      { key: 'semester', value: values.semester || undefined },
      { key: 'courseType', value: values.courseType || undefined },
      { key: 'deliveryType', value: values.deliveryType || undefined },
    ])
    router.push(`/dashboard/courses?${newSearchParams}`)
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'programId', value: undefined },
      { key: 'semester', value: undefined },
      { key: 'courseType', value: undefined },
      { key: 'deliveryType', value: undefined },
    ])
    router.push(`/dashboard/courses?${newSearchParams}`)
    onComplete?.()
  }

  return (
    <FieldSet data-testid="CourseFilterForm">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          {!isProgramScoped && (
            <Field>
              <FieldLabel htmlFor="Pilih program studi">
                Program Studi
              </FieldLabel>
              <Controller
                name="programId"
                control={control}
                render={({ field }) => (
                  <ProgramsCombobox
                    value={comboboxProgram}
                    isLoading={
                      Boolean(initialProgramId) && isLoadingInitialProgram
                    }
                    onValueChange={(program) => {
                      setSelectedProgram(program ?? null)
                      field.onChange(program?.id ?? undefined)
                    }}
                  />
                )}
              />
            </Field>
          )}
          <Field>
            <FieldLabel htmlFor="filter-semester">Semester</FieldLabel>
            <Input
              id="filter-semester"
              type="number"
              min={1}
              max={16}
              placeholder="1"
              aria-invalid={!!errors.semester}
              {...register('semester')}
            />
            {errors.semester && (
              <FieldError>{errors.semester.message}</FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="filter-course-type">
              Jenis Mata Kuliah
            </FieldLabel>
            <Controller
              name="courseType"
              control={control}
              render={({ field }) => (
                <CourseTypeSelector
                  id="filter-course-type"
                  allowEmpty
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="filter-course-delivery-type">
              Metode Perkuliahan
            </FieldLabel>
            <Controller
              name="deliveryType"
              control={control}
              render={({ field }) => (
                <CourseDeliveryTypeSelector
                  id="filter-course-delivery-type"
                  allowEmpty
                  value={field.value}
                  onValueChange={field.onChange}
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
