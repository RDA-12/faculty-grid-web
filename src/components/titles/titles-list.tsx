'use client'

import TitlesTable from './titles-table'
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
import type { GetTitlesQueryResult } from '@/lib/titles/titles.query'
import { useTitles } from '@/lib/titles/titles.hook'
import { useRouter } from 'next/navigation'
import type { TitlesQueryParams } from '@/lib/titles/titles.schema'
import { ListPagination } from '../common/list-pagination'

type TitlesListProps = {
  initial?: GetTitlesQueryResult
  params?: TitlesQueryParams
}

export default function TitlesList({ initial, params }: TitlesListProps) {
  const router = useRouter()
  const { titles, error, refresh } = useTitles(initial, params, {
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

  if (titles) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <TitlesTable titles={titles.data} />
        <ListPagination
          pagination={titles.pagination}
          basePath="/dashboard/titles"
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
