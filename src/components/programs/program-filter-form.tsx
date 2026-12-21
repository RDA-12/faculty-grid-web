'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import type { DashboardScope } from '@/lib/common/dashboard-scope'
import { useFaculty } from '@/lib/faculties/faculties.hook'
import type { Faculty } from '@/lib/faculties/faculty.types'
import { ProgramDegreeLevel } from '@/lib/programs/program.types'
import { createQueryString } from '@/lib/utils'
import FacultiesCombobox from '../faculties/faculties-combobox'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import { Button } from '../ui/button'
import { Field, FieldGroup, FieldLabel, FieldSet } from '../ui/field'
import ProgramDegreeSelector from './program-degree-selector'

type ProgramFilterValues = {
  facultyId?: string
  degreeLevel?: ProgramDegreeLevel
}

type ProgramFilterFormProps = {
  onComplete?: () => void
}

export function getProgramFilterParams(
  searchParams: ReadonlyURLSearchParams,
  scope: DashboardScope,
) {
  const isFacultyScoped = scope.type === 'faculty'
  const facultyId = isFacultyScoped
    ? undefined
    : searchParams.get('facultyId') || undefined
  const degreeLevelParam = searchParams.get('degreeLevel')
  const degreeLevel = Object.values(ProgramDegreeLevel).includes(
    degreeLevelParam as ProgramDegreeLevel,
  )
    ? (degreeLevelParam as ProgramDegreeLevel)
    : undefined

  return {
    facultyId,
    degreeLevel,
    activeFilterCount:
      Number(Boolean(facultyId)) + Number(Boolean(degreeLevel)),
  }
}

/**
 * Pure filter form for filtering programs by faculty and degree level.
 */
export default function ProgramFilterForm({
  onComplete,
}: ProgramFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { scope } = useDashboardScope()
  const isFacultyScoped = scope.type === 'faculty'
  const { facultyId: initialFacultyId, degreeLevel: initialDegreeLevel } =
    getProgramFilterParams(searchParams, scope)

  const [selectedFaculty, setSelectedFaculty] = useState<
    Faculty | null | undefined
  >(undefined)

  const { faculty: initialFaculty, isLoading: isLoadingInitialFaculty } =
    useFaculty(!isFacultyScoped ? initialFacultyId : undefined)

  const { handleSubmit, control } = useForm<ProgramFilterValues>({
    defaultValues: {
      facultyId: initialFacultyId,
      degreeLevel: initialDegreeLevel,
    },
  })

  const comboboxFaculty =
    selectedFaculty !== undefined
      ? selectedFaculty
      : initialFacultyId
        ? initialFaculty
        : null

  const onSubmit = (values: ProgramFilterValues) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      {
        key: 'facultyId',
        value: isFacultyScoped ? undefined : values.facultyId || undefined,
      },
      { key: 'degreeLevel', value: values.degreeLevel || undefined },
    ])
    router.push(`/dashboard/programs?${newSearchParams}`)
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'facultyId', value: undefined },
      { key: 'degreeLevel', value: undefined },
    ])
    router.push(`/dashboard/programs?${newSearchParams}`)
    onComplete?.()
  }

  return (
    <FieldSet data-testid="ProgramFilterForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          {!isFacultyScoped && (
            <Field>
              <FieldLabel htmlFor="Pilih fakultas">Fakultas</FieldLabel>
              <Controller
                name="facultyId"
                control={control}
                render={({ field }) => (
                  <FacultiesCombobox
                    value={comboboxFaculty}
                    isLoading={
                      Boolean(initialFacultyId) && isLoadingInitialFaculty
                    }
                    onValueChange={(faculty) => {
                      setSelectedFaculty(faculty ?? null)
                      field.onChange(faculty?.id ?? undefined)
                    }}
                  />
                )}
              />
            </Field>
          )}
          <Field>
            <FieldLabel htmlFor="filter-degree-level">
              Tingkat Pendidikan
            </FieldLabel>
            <Controller
              name="degreeLevel"
              control={control}
              render={({ field }) => (
                <ProgramDegreeSelector
                  id="filter-degree-level"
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
