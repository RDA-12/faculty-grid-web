'use client'

import AcademicYearsTable from './academic-years-table'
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
import type { GetAcademicYearsQueryResult } from '@/lib/academic-years/academic-years.query'
import { useAcademicYears } from '@/lib/academic-years/academic-years.hook'
import { useRouter } from 'next/navigation'
import type { AcademicYearsQueryParams } from '@/lib/academic-years/academic-years.schema'
import { ListPagination } from '../common/list-pagination'

type AcademicYearsListProps = {
  initial?: GetAcademicYearsQueryResult
  params?: AcademicYearsQueryParams
}

export default function AcademicYearsList({
  initial,
  params,
}: AcademicYearsListProps) {
  const router = useRouter()
  const { academicYears, error, refresh } = useAcademicYears(initial, params, {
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

  if (academicYears) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <AcademicYearsTable academicYears={academicYears.data} />
        <ListPagination
          pagination={academicYears.pagination}
          basePath="/dashboard/academic-years"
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
