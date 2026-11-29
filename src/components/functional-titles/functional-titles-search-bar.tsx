'use client'

import { Search } from 'lucide-react'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '../ui/input-group'
import { useForm } from 'react-hook-form'
import {
  FunctionalTitlesQueryScheme,
  type FunctionalTitlesQueryParams,
} from '@/lib/functional-titles/functional-titles.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter, useSearchParams } from 'next/navigation'
import { createQueryString } from '@/lib/utils'
import AddFunctionalTitleButton from './add-functional-title-button'

type FunctionalTitlesSearchBarProps = {
  initialParams?: FunctionalTitlesQueryParams
}

export default function FunctionalTitlesSearchBar({
  initialParams,
}: FunctionalTitlesSearchBarProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(FunctionalTitlesQueryScheme),
    defaultValues: initialParams,
  })
  const onSubmit = (params: FunctionalTitlesQueryParams) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'search', value: params.search ?? '' },
    ])
    router.push(`/dashboard/functional-titles?${newSearchParams}`)
  }

  return (
    <div className="flex flex-row gap-2 shrink-0">
      <InputGroup>
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1">
          <InputGroupInput
            id="search"
            aria-label="search"
            aria-invalid={!!errors?.search}
            placeholder="Lektor"
            {...register('search')}
          />
        </form>
        <InputGroupAddon align={'inline-start'}>
          <Search />
        </InputGroupAddon>
        <InputGroupAddon align={'inline-end'}>
          <InputGroupButton
            type="button"
            onClick={() => {
              reset({ search: '' })
              const pageSize = searchParams.get('pageSize') ?? ''
              router.push(`/dashboard/functional-titles?pageSize=${pageSize}`)
            }}
          >
            Hapus
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <AddFunctionalTitleButton />
    </div>
  )
}
