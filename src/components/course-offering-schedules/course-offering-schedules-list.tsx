'use client'

import CourseOfferingSchedulesTable from './course-offering-schedules-table'
import { Spinner } from '../ui/spinner'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '../ui/empty'
import { CircleX } from 'lucide-react'
import { Button } from '../ui/button'
import type { GetCourseOfferingSchedulesQueryResult } from '@/lib/course-offering-schedules/course-offering-schedules.query'
import { useCourseOfferingSchedules } from '@/lib/course-offering-schedules/course-offering-schedules.hook'
import { useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { CourseOfferingSchedulesQueryParams } from '@/lib/course-offering-schedules/course-offering-schedules.schema'
import { Field, FieldLabel } from '../ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '../ui/pagination'
import { createQueryString } from '@/lib/utils'
import type { Route } from 'next'

type CourseOfferingSchedulesListProps = {
  initial?: GetCourseOfferingSchedulesQueryResult
  params?: CourseOfferingSchedulesQueryParams
}

export default function CourseOfferingSchedulesList({
  initial,
  params,
}: CourseOfferingSchedulesListProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { courseOfferingSchedules, error, refresh } =
    useCourseOfferingSchedules(initial, params, {
      onResult: (res) => {
        if (res.error?.status === 401) {
          router.replace('/api/auth/logout')
        }
      },
    })

  const nextPageLink = useCallback(() => {
    if (!courseOfferingSchedules?.pagination) return null
    if (
      courseOfferingSchedules.pagination.total /
        courseOfferingSchedules.pagination.pageSize <=
      courseOfferingSchedules.pagination.page
    )
      return null
    const newParams = createQueryString(searchParams, [
      {
        key: 'page',
        value: (courseOfferingSchedules.pagination.page + 1).toString(),
      },
    ])
    return `/dashboard/course-offering-schedules?${newParams}` satisfies Route
  }, [courseOfferingSchedules, searchParams])

  const prevPageLink = useCallback(() => {
    if (!courseOfferingSchedules?.pagination) return null
    if (courseOfferingSchedules.pagination.page <= 1) return null
    const newParams = createQueryString(searchParams, [
      {
        key: 'page',
        value: (courseOfferingSchedules.pagination.page - 1).toString(),
      },
    ])
    return `/dashboard/course-offering-schedules?${newParams}` satisfies Route
  }, [courseOfferingSchedules, searchParams])

  if (error) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant={'icon'}>
            <CircleX />
          </EmptyMedia>
          <EmptyTitle>{error.title}</EmptyTitle>
          <EmptyDescription>{error.detail}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button onClick={refresh}>Coba lagi</Button>
        </EmptyContent>
      </Empty>
    )
  }

  if (courseOfferingSchedules) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <CourseOfferingSchedulesTable
          courseOfferingSchedules={courseOfferingSchedules.data}
        />
        <div className="flex flex-row justify-end gap-4 shrink-0">
          <Field orientation="horizontal" className="w-fit">
            <FieldLabel htmlFor="select-rows-per-page">
              Data per halaman
            </FieldLabel>
            <Select
              defaultValue="10"
              value={courseOfferingSchedules.pagination.pageSize.toString()}
              onValueChange={(v) => {
                const newParams = createQueryString(searchParams, [
                  {
                    key: 'page',
                    value: '1',
                  },
                  {
                    key: 'pageSize',
                    value: v,
                  },
                ])
                router.push(`/dashboard/course-offering-schedules?${newParams}`)
              }}
            >
              <SelectTrigger className="w-20" id="select-rows-per-page">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="start">
                <SelectGroup>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Pagination className="mx-0 w-auto">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious href={prevPageLink()} text="Sebelumnya" />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext href={nextPageLink()} text="Selanjutnya" />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col justify-center items-center gap-4 min-h-0">
      <Spinner className="size-16" />
    </div>
  )
}
