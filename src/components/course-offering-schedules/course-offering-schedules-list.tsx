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
import { useRouter } from 'next/navigation'
import type { CourseOfferingSchedulesQueryParams } from '@/lib/course-offering-schedules/course-offering-schedules.schema'
import { ListPagination } from '../common/list-pagination'

type CourseOfferingSchedulesListProps = {
  initial?: GetCourseOfferingSchedulesQueryResult
  params?: CourseOfferingSchedulesQueryParams
}

export default function CourseOfferingSchedulesList({
  initial,
  params,
}: CourseOfferingSchedulesListProps) {
  const router = useRouter()
  const { courseOfferingSchedules, error, refresh } =
    useCourseOfferingSchedules(initial, params, {
      onResult: (res) => {
        if (res.error?.status === 401) {
          router.replace('/api/auth/logout')
        }
      },
    })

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
        <ListPagination
          pagination={courseOfferingSchedules.pagination}
          basePath="/dashboard/course-offering-schedules"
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
