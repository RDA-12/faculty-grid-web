'use client'

import ProgramsTable from './programs-table'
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
import type { GetProgramsQueryResult } from '@/lib/programs/programs.query'
import { usePrograms } from '@/lib/programs/programs.hook'
import { useRouter } from 'next/navigation'
import type { ProgramsQueryParams } from '@/lib/programs/programs.schema'
import { ListPagination } from '../common/list-pagination'

type ProgramsListProps = {
  initial?: GetProgramsQueryResult
  params?: ProgramsQueryParams
}

export default function ProgramsList({ initial, params }: ProgramsListProps) {
  const router = useRouter()
  const { programs, error, refresh } = usePrograms(initial, params, {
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

  if (programs) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <ProgramsTable programs={programs.data} />
        <ListPagination
          pagination={programs.pagination}
          basePath="/dashboard/programs"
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
