'use client'

import { Controller, useForm } from 'react-hook-form'
import {
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from 'next/navigation'
import { TitleScope } from '@/lib/titles/titles.types'
import { createQueryString } from '@/lib/utils'
import { Button } from '../ui/button'
import { Field, FieldGroup, FieldLabel, FieldSet } from '../ui/field'
import TitleScopeSelector from './title-scope-selector'

type TitleFilterValues = {
  scope?: TitleScope
}

type TitleFilterFormProps = {
  onComplete?: () => void
}

export function getTitleFilterParams(searchParams: ReadonlyURLSearchParams) {
  const scopeParam = searchParams.get('scope')
  const scope = Object.values(TitleScope).includes(scopeParam as TitleScope)
    ? (scopeParam as TitleScope)
    : undefined

  return {
    scope,
    activeFilterCount: Number(Boolean(scope)),
  }
}

/**
 * Pure filter form for filtering structural titles by scope.
 */
export default function TitleFilterForm({ onComplete }: TitleFilterFormProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { scope: initialScope } = getTitleFilterParams(searchParams)

  const { handleSubmit, control } = useForm<TitleFilterValues>({
    defaultValues: {
      scope: initialScope,
    },
  })

  const onSubmit = (values: TitleFilterValues) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'scope', value: values.scope || undefined },
    ])
    router.push(`/dashboard/titles?${newSearchParams}`)
    onComplete?.()
  }

  const onReset = () => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'scope', value: undefined },
    ])
    router.push(`/dashboard/titles?${newSearchParams}`)
    onComplete?.()
  }

  return (
    <FieldSet data-testid="TitleFilterForm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="filter-title-scope">
              Lingkup Jabatan
            </FieldLabel>
            <Controller
              name="scope"
              control={control}
              render={({ field }) => (
                <TitleScopeSelector
                  id="filter-title-scope"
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
