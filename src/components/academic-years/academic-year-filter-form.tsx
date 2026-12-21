'use client'

import { Controller, useForm } from 'react-hook-form'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import { AcademicYearStatus } from '@/lib/academic-years/academic-year.types'
import { createQueryString } from '@/lib/utils'
import { Button } from '../ui/button'
import { Field, FieldGroup, FieldLabel, FieldSet } from '../ui/field'
import AcademicYearStatusSelector from './academic-year-status-selector'

type AcademicYearFilterValues = {
  status?: AcademicYearStatus
}

type AcademicYearFilterFormProps = {
  onComplete?: () => void
}

export function getAcademicYearFilterParams(
  searchParams: ReadonlyURLSearchParams,
) {
  const statusParam = searchParams.get('status')
  const status = Object.values(AcademicYearStatus).includes(
    statusParam as AcademicYearStatus,
  )
    ? (statusParam as AcademicYearStatus)
    : undefined

  return {
    status,
    activeFilterCount: Number(Boolean(status)),
  }
}

/**
 * Pure filter form for filtering academic years by status.
 */
export default function AcademicYearFilterForm({
  onComplete,
}: AcademicYearFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { status: initialStatus } = getAcademicYearFilterParams(searchParams)

  const { handleSubmit, control } = useForm<AcademicYearFilterValues>({
    defaultValues: {
      status: initialStatus,
    },
  })

  const onSubmit = (values: AcademicYearFilterValues) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'status', value: values.status || undefined },
    ])
    router.push(`/dashboard/academic-years?${newSearchParams}`)
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'status', value: undefined },
    ])
    router.push(`/dashboard/academic-years?${newSearchParams}`)
    onComplete?.()
  }

  return (
    <FieldSet data-testid="AcademicYearFilterForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="filter-academic-year-status">
              Status Tahun Akademik
            </FieldLabel>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <AcademicYearStatusSelector
                  id="filter-academic-year-status"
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
