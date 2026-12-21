'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import type { AcademicYear } from '@/lib/academic-years/academic-year.types'
import { useAcademicYear } from '@/lib/academic-years/academic-years.hook'
import { TermStatus } from '@/lib/terms/term.types'
import { createQueryString } from '@/lib/utils'
import AcademicYearsCombobox from '../academic-years/academic-years-combobox'
import { Button } from '../ui/button'
import { Field, FieldGroup, FieldLabel, FieldSet } from '../ui/field'
import TermStatusSelector from './term-status-selector'

type TermFilterValues = {
  academicYearId?: string
  status?: TermStatus
}

type TermFilterFormProps = {
  onComplete?: () => void
}

export function getTermFilterParams(searchParams: ReadonlyURLSearchParams) {
  const academicYearId = searchParams.get('academicYearId') || undefined
  const statusParam = searchParams.get('status')
  const status = Object.values(TermStatus).includes(statusParam as TermStatus)
    ? (statusParam as TermStatus)
    : undefined

  return {
    academicYearId,
    status,
    activeFilterCount:
      Number(Boolean(academicYearId)) + Number(Boolean(status)),
  }
}

/**
 * Pure filter form for filtering terms by academic year and status.
 */
export default function TermFilterForm({ onComplete }: TermFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { academicYearId: initialAcademicYearId, status: initialStatus } =
    getTermFilterParams(searchParams)

  const [selectedAcademicYear, setSelectedAcademicYear] = useState<
    AcademicYear | null | undefined
  >(undefined)

  const {
    academicYear: initialAcademicYear,
    isLoading: isLoadingInitialAcademicYear,
  } = useAcademicYear(initialAcademicYearId)

  const { handleSubmit, control } = useForm<TermFilterValues>({
    defaultValues: {
      academicYearId: initialAcademicYearId,
      status: initialStatus,
    },
  })

  const comboboxAcademicYear =
    selectedAcademicYear !== undefined
      ? selectedAcademicYear
      : initialAcademicYearId
        ? initialAcademicYear
        : null

  const onSubmit = (values: TermFilterValues) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'academicYearId', value: values.academicYearId || undefined },
      { key: 'status', value: values.status || undefined },
    ])
    router.push(`/dashboard/terms?${newSearchParams}`)
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'academicYearId', value: undefined },
      { key: 'status', value: undefined },
    ])
    router.push(`/dashboard/terms?${newSearchParams}`)
    onComplete?.()
  }

  return (
    <FieldSet data-testid="TermFilterForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="Pilih tahun akademik">
              Tahun Akademik
            </FieldLabel>
            <Controller
              name="academicYearId"
              control={control}
              render={({ field }) => (
                <AcademicYearsCombobox
                  value={comboboxAcademicYear}
                  isLoading={
                    Boolean(initialAcademicYearId) &&
                    isLoadingInitialAcademicYear
                  }
                  onValueChange={(academicYear) => {
                    setSelectedAcademicYear(academicYear ?? null)
                    field.onChange(academicYear?.id ?? undefined)
                  }}
                />
              )}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="filter-term-status">
              Status Semester
            </FieldLabel>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <TermStatusSelector
                  id="filter-term-status"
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
