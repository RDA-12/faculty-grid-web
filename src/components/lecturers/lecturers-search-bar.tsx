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
  LecturersQueryScheme,
  type LecturersQueryParams,
} from '@/lib/lecturers/lecturers.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter, useSearchParams } from 'next/navigation'
import { createQueryString } from '@/lib/utils'
import AddLecturerButton from './add-lecturer-button'

type LecturersSearchBarProps = {
  initialParams?: LecturersQueryParams
}

export default function LecturersSearchBar({
  initialParams,
}: LecturersSearchBarProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(LecturersQueryScheme),
    defaultValues: initialParams,
  })
  const onSubmit = (params: LecturersQueryParams) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'search', value: params.search ?? '' },
    ])
    router.push(`/dashboard/lecturers?${newSearchParams}`)
  }

  return (
    <div className="flex flex-row gap-2 shrink-0">
      <InputGroup>
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1">
          <InputGroupInput
            id="search"
            aria-label="search"
            aria-invalid={!!errors?.search}
            placeholder="Budi Santoso"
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
              router.push(`/dashboard/lecturers?pageSize=${pageSize}`)
            }}
          >
            Hapus
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <AddLecturerButton />
    </div>
  )
}
