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
  CoursesQueryScheme,
  type CoursesQueryParams,
} from '@/lib/courses/courses.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter, useSearchParams } from 'next/navigation'
import { createQueryString } from '@/lib/utils'
import AddCourseButton from './add-course-button'
import FilterCourseButton from './filter-course-button'

type CoursesSearchBarProps = {
  initialParams?: CoursesQueryParams
}

export default function CoursesSearchBar({
  initialParams,
}: CoursesSearchBarProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(CoursesQueryScheme),
    defaultValues: initialParams,
  })
  const onSubmit = (params: CoursesQueryParams) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'search', value: params.search ?? '' },
    ])
    router.push(`/dashboard/courses?${newSearchParams}`)
  }

  return (
    <div className="flex flex-row gap-2 shrink-0">
      <InputGroup>
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1">
          <InputGroupInput
            id="search"
            aria-label="search"
            aria-invalid={!!errors?.search}
            placeholder="Algoritma dan Pemrograman"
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
              router.push(`/dashboard/courses?${newSearchParams}`)
            }}
          >
            Hapus
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FilterCourseButton />
      <AddCourseButton />
    </div>
  )
}
