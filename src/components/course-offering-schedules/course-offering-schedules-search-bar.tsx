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
  CourseOfferingSchedulesQueryScheme,
  type CourseOfferingSchedulesQueryParams,
} from '@/lib/course-offering-schedules/course-offering-schedules.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter, useSearchParams } from 'next/navigation'
import { createQueryString } from '@/lib/utils'
import AddCourseOfferingScheduleButton from './add-course-offering-schedule-button'
import FilterCourseOfferingScheduleButton from './filter-course-offering-schedule-button'

type CourseOfferingSchedulesSearchBarProps = {
  initialParams?: CourseOfferingSchedulesQueryParams
}

export default function CourseOfferingSchedulesSearchBar({
  initialParams,
}: CourseOfferingSchedulesSearchBarProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(CourseOfferingSchedulesQueryScheme),
    defaultValues: initialParams,
  })
  const onSubmit = (params: CourseOfferingSchedulesQueryParams) => {
    const newSearchParams = createQueryString(searchParams, [
      { key: 'page', value: '1' },
      { key: 'search', value: params.search ?? '' },
    ])
    router.push(`/dashboard/course-offering-schedules?${newSearchParams}`)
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
              router.push(
                `/dashboard/course-offering-schedules?${newSearchParams}`,
              )
            }}
          >
            Hapus
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FilterCourseOfferingScheduleButton />
      <AddCourseOfferingScheduleButton />
    </div>
  )
}
