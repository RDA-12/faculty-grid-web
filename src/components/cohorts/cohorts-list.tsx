'use client'

import CohortsTable from './cohorts-table'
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
import type { GetCohortsQueryResult } from '@/lib/cohorts/cohorts.query'
import { useCohorts } from '@/lib/cohorts/cohorts.hook'
import { useRouter } from 'next/navigation'
import type { CohortsQueryParams } from '@/lib/cohorts/cohorts.schema'
import { ListPagination } from '../common/list-pagination'

type CohortsListProps = {
  initial?: GetCohortsQueryResult
  params?: CohortsQueryParams
}

export default function CohortsList({ initial, params }: CohortsListProps) {
  const router = useRouter()
  const { cohorts, error, refresh } = useCohorts(initial, params, {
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

  if (cohorts) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <CohortsTable cohorts={cohorts.data} />
        <ListPagination
          pagination={cohorts.pagination}
          basePath="/dashboard/cohorts"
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
