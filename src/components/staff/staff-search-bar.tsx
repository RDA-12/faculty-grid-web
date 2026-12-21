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
  StaffQueryScheme,
  type StaffQueryParams,
} from '@/lib/staff/staff.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter, useSearchParams } from 'next/navigation'
import { createQueryString } from '@/lib/utils'
import AddStaffButton from './add-staff-button'
import FilterStaffButton from './filter-staff-button'

type StaffSearchBarProps = {
  initialParams?: StaffQueryParams
}

export default function StaffSearchBar({ initialParams }: StaffSearchBarProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(StaffQueryScheme),
    defaultValues: initialParams,
  })
  const onSubmit = (params: StaffQueryParams) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'search', value: params.search ?? '' },
    ])
    router.push(`/dashboard/staff?${newSearchParams}`)
  }

  return (
    <div className="flex flex-row gap-2 shrink-0">
      <InputGroup>
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1">
          <InputGroupInput
            id="search"
            aria-label="search"
            aria-invalid={!!errors?.search}
            placeholder="Siti Rahayu"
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
              const newSearchParams = createQueryString(searchParams, [
                { key: 'page', value: '1' },
                { key: 'search', value: undefined },
              ])
              router.push(`/dashboard/staff?${newSearchParams}`)
            }}
          >
            Hapus
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FilterStaffButton />
      <AddStaffButton />
    </div>
  )
}
