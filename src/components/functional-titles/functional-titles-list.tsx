'use client'

import FunctionalTitlesTable from './functional-titles-table'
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
import type { GetFunctionalTitlesQueryResult } from '@/lib/functional-titles/functional-titles.query'
import { useFunctionalTitles } from '@/lib/functional-titles/functional-titles.hook'
import { useRouter } from 'next/navigation'
import type { FunctionalTitlesQueryParams } from '@/lib/functional-titles/functional-titles.schema'
import { ListPagination } from '../common/list-pagination'

type FunctionalTitlesListProps = {
  initial?: GetFunctionalTitlesQueryResult
  params?: FunctionalTitlesQueryParams
}

export default function FunctionalTitlesList({
  initial,
  params,
}: FunctionalTitlesListProps) {
  const router = useRouter()
  const { functionalTitles, error, refresh } = useFunctionalTitles(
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

  if (functionalTitles) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <FunctionalTitlesTable functionalTitles={functionalTitles.data} />
        <ListPagination
          pagination={functionalTitles.pagination}
          basePath="/dashboard/functional-titles"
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
