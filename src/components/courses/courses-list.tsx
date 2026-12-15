'use client'

import CoursesTable from './courses-table'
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
import type { GetCoursesQueryResult } from '@/lib/courses/courses.query'
import { useCourses } from '@/lib/courses/courses.hook'
import { useRouter } from 'next/navigation'
import type { CoursesQueryParams } from '@/lib/courses/courses.schema'
import { ListPagination } from '../common/list-pagination'

type CoursesListProps = {
  initial?: GetCoursesQueryResult
  params?: CoursesQueryParams
}

export default function CoursesList({ initial, params }: CoursesListProps) {
  const router = useRouter()
  const { courses, error, refresh } = useCourses(initial, params, {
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

  if (courses) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <CoursesTable courses={courses.data} />
        <ListPagination
          pagination={courses.pagination}
          basePath="/dashboard/courses"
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
