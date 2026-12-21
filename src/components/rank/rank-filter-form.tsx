'use client'

import { Controller, useForm } from 'react-hook-form'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import { RankType } from '@/lib/rank/rank.types'
import { createQueryString } from '@/lib/utils'
import { Button } from '../ui/button'
import { Field, FieldGroup, FieldLabel, FieldSet } from '../ui/field'
import RankTypeSelector from './rank-type-selector'

type RankFilterValues = {
  type?: RankType
}

type RankFilterFormProps = {
  onComplete?: () => void
}

export function getRankFilterParams(searchParams: ReadonlyURLSearchParams) {
  const typeParam = searchParams.get('type')
  const type = Object.values(RankType).includes(typeParam as RankType)
    ? (typeParam as RankType)
    : undefined

  return {
    type,
    activeFilterCount: Number(Boolean(type)),
  }
}

/**
 * Pure filter form for filtering ranks by type.
 */
export default function RankFilterForm({ onComplete }: RankFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { type: initialType } = getRankFilterParams(searchParams)

  const { handleSubmit, control } = useForm<RankFilterValues>({
    defaultValues: {
      type: initialType,
    },
  })

  const onSubmit = (values: RankFilterValues) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'type', value: values.type || undefined },
    ])
    router.push(`/dashboard/ranks?${newSearchParams}`)
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'type', value: undefined },
    ])
    router.push(`/dashboard/ranks?${newSearchParams}`)
    onComplete?.()
  }

  return (
    <FieldSet data-testid="RankFilterForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="filter-rank-type">
              Jenis Pangkat/Golongan
            </FieldLabel>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <RankTypeSelector
                  id="filter-rank-type"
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
