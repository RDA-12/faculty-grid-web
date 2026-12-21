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
  CourseOfferingsQueryScheme,
  type CourseOfferingsQueryParams,
} from '@/lib/course-offerings/course-offerings.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter, useSearchParams } from 'next/navigation'
import { createQueryString } from '@/lib/utils'
import AddCourseOfferingButton from './add-course-offering-button'
import FilterCourseOfferingButton from './filter-course-offering-button'

type CourseOfferingsSearchBarProps = {
  initialParams?: CourseOfferingsQueryParams
}

export default function CourseOfferingsSearchBar({
  initialParams,
}: CourseOfferingsSearchBarProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(CourseOfferingsQueryScheme),
    defaultValues: initialParams,
  })
  const onSubmit = (params: CourseOfferingsQueryParams) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'search', value: params.search ?? '' },
    ])
    router.push(`/dashboard/course-offerings?${newSearchParams}`)
  }

  return (
    <div className="flex flex-row gap-2 shrink-0">
      <InputGroup>
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1">
          <InputGroupInput
            id="search"
            aria-label="search"
            aria-invalid={!!errors?.search}
            placeholder="Kelas A"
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
              router.push(`/dashboard/course-offerings?${newSearchParams}`)
            }}
          >
            Hapus
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FilterCourseOfferingButton />
      <AddCourseOfferingButton />
    </div>
  )
}
