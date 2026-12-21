'use client'

import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import z from 'zod'
import { CohortStatus } from '@/lib/cohorts/cohort.types'
import { createQueryString } from '@/lib/utils'
import { Button } from '../ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from '../ui/field'
import { Input } from '../ui/input'
import CohortStatusSelector from './cohort-status-selector'

const CohortFilterFormSchema = z.object({
  status: z.enum(CohortStatus).optional(),
  entryYear: z
    .string()
    .trim()
    .refine((val) => val === '' || /^-?\d+$/.test(val), {
      error: 'Harus berupa bilangan bulat',
    })
    .refine((val) => val === '' || Number(val) >= 1900, {
      error: 'Minimal 1900',
    })
    .refine((val) => val === '' || Number(val) <= 2100, {
      error: 'Maksimal 2100',
    }),
})

type CohortFilterFormValues = z.infer<typeof CohortFilterFormSchema>

type CohortFilterFormProps = {
  onComplete?: () => void
}

export function getCohortFilterParams(searchParams: ReadonlyURLSearchParams) {
  const statusParam = searchParams.get('status')
  const status = Object.values(CohortStatus).includes(
    statusParam as CohortStatus,
  )
    ? (statusParam as CohortStatus)
    : undefined

  const entryYearParam = searchParams.get('entryYear')
  const entryYearNum = entryYearParam ? Number(entryYearParam) : undefined
  const entryYear =
    entryYearNum !== undefined &&
    Number.isInteger(entryYearNum) &&
    entryYearNum >= 1900 &&
    entryYearNum <= 2100
      ? entryYearNum
      : undefined

  return {
    status,
    entryYear,
    activeFilterCount:
      Number(Boolean(status)) + Number(entryYear !== undefined),
  }
}

/**
 * Pure filter form for filtering cohorts by status and entry year.
 */
export default function CohortFilterForm({
  onComplete,
}: CohortFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { status: initialStatus, entryYear: initialEntryYear } =
    getCohortFilterParams(searchParams)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CohortFilterFormValues>({
    resolver: zodResolver(CohortFilterFormSchema),
    defaultValues: {
      status: initialStatus,
      entryYear: initialEntryYear !== undefined ? String(initialEntryYear) : '',
    },
  })

  const onSubmit = (values: CohortFilterFormValues) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'status', value: values.status || undefined },
      { key: 'entryYear', value: values.entryYear || undefined },
    ])
    router.push(`/dashboard/cohorts?${newSearchParams}`)
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'status', value: undefined },
      { key: 'entryYear', value: undefined },
    ])
    router.push(`/dashboard/cohorts?${newSearchParams}`)
    onComplete?.()
  }

  return (
    <FieldSet data-testid="CohortFilterForm">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="filter-cohort-status">
              Status Angkatan
            </FieldLabel>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <CohortStatusSelector
                  id="filter-cohort-status"
                  allowEmpty
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="filter-entry-year">Tahun Masuk</FieldLabel>
            <Input
              id="filter-entry-year"
              type="number"
              min={1900}
              max={2100}
              placeholder="2026"
              aria-invalid={!!errors.entryYear}
              {...register('entryYear')}
            />
            {errors.entryYear && (
              <FieldError>{errors.entryYear.message}</FieldError>
            )}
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
