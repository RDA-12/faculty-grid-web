'use client'

import CourseOfferingsTable from './course-offerings-table'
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
import type { GetCourseOfferingsQueryResult } from '@/lib/course-offerings/course-offerings.query'
import { useCourseOfferings } from '@/lib/course-offerings/course-offerings.hook'
import { useRouter } from 'next/navigation'
import type { CourseOfferingsQueryParams } from '@/lib/course-offerings/course-offerings.schema'
import { ListPagination } from '../common/list-pagination'

type CourseOfferingsListProps = {
  initial?: GetCourseOfferingsQueryResult
  params?: CourseOfferingsQueryParams
}

export default function CourseOfferingsList({
  initial,
  params,
}: CourseOfferingsListProps) {
  const router = useRouter()
  const { courseOfferings, error, refresh } = useCourseOfferings(
    initial,
    params,
    {
      onResult: (res) => {
        if (res.error?.status === 401) {
          router.replace('/api/auth/logout')
        }
      },
    },
  )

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

  if (courseOfferings) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <CourseOfferingsTable courseOfferings={courseOfferings.data} />
        <ListPagination
          pagination={courseOfferings.pagination}
          basePath="/dashboard/course-offerings"
        />
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col justify-center items-center gap-4 min-h-0">
      <Spinner className="size-16" />
    </div>
  )
}
