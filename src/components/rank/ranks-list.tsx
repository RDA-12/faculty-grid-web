'use client'

import RanksTable from './ranks-table'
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
import type { GetRanksQueryResult } from '@/lib/rank/rank.query'
import { useRanks } from '@/lib/rank/rank.hook'
import { useRouter } from 'next/navigation'
import type { RanksQueryParams } from '@/lib/rank/rank.schema'
import { ListPagination } from '../common/list-pagination'

type RanksListProps = {
  initial?: GetRanksQueryResult
  params?: RanksQueryParams
}

export default function RanksList({ initial, params }: RanksListProps) {
  const router = useRouter()
  const { ranks, error, refresh } = useRanks(initial, params, {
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

  if (ranks) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <RanksTable ranks={ranks.data} />
        <ListPagination
          pagination={ranks.pagination}
          basePath="/dashboard/ranks"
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
