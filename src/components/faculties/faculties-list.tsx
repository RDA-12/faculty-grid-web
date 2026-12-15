'use client'

import FacultiesTable from './faculties-table'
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
import type { GetFacultiesQueryResult } from '@/lib/faculties/faculties.query'
import { useFaculties } from '@/lib/faculties/faculties.hook'
import { useRouter } from 'next/navigation'
import type { FacultiesQueryParams } from '@/lib/faculties/faculties.schema'
import { ListPagination } from '../common/list-pagination'

type FacultiesListProps = {
  initial?: GetFacultiesQueryResult
  params?: FacultiesQueryParams
}

export default function FacultiesList({ initial, params }: FacultiesListProps) {
  const router = useRouter()
  const { faculties, error, refresh } = useFaculties(initial, params, {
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

  if (faculties) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <FacultiesTable faculties={faculties.data} />
        <ListPagination
          pagination={faculties.pagination}
          basePath="/dashboard/faculties"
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
