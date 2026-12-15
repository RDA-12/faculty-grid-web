'use client'

import TermsTable from './terms-table'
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
import type { GetTermsQueryResult } from '@/lib/terms/terms.query'
import { useTerms } from '@/lib/terms/terms.hook'
import { useRouter } from 'next/navigation'
import type { TermsQueryParams } from '@/lib/terms/terms.schema'
import { ListPagination } from '../common/list-pagination'

type TermsListProps = {
  initial?: GetTermsQueryResult
  params?: TermsQueryParams
}

export default function TermsList({ initial, params }: TermsListProps) {
  const router = useRouter()
  const { terms, error, refresh } = useTerms(initial, params, {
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

  if (terms) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <TermsTable terms={terms.data} />
        <ListPagination
          pagination={terms.pagination}
          basePath="/dashboard/terms"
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
