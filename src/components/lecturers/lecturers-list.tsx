'use client'

import { LecturerType } from '@/lib/lecturers/lecturer.types'

import LecturersTable from './lecturers-table'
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
import type { GetLecturersQueryResult } from '@/lib/lecturers/lecturers.query'
import { useLecturers } from '@/lib/lecturers/lecturers.hook'
import { useRouter } from 'next/navigation'
import type { LecturersQueryParams } from '@/lib/lecturers/lecturers.schema'
import { ListPagination } from '../common/list-pagination'

type LecturersListProps = {
  initial?: GetLecturersQueryResult
  params?: LecturersQueryParams
  lecturerType?: LecturerType
}

export default function LecturersList({
  initial,
  params,
  lecturerType,
}: LecturersListProps) {
  const resolvedType = params?.type ?? lecturerType ?? LecturerType.internal
  const effectiveParams = lecturerType
    ? { ...params, type: params?.type ?? lecturerType }
    : params
  const router = useRouter()
  const { lecturers, error, refresh } = useLecturers(initial, effectiveParams, {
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

  if (lecturers) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <LecturersTable
          lecturers={lecturers.data}
          lecturerType={resolvedType}
        />
        <ListPagination
          pagination={lecturers.pagination}
          basePath={
            resolvedType === LecturerType.guest
              ? '/dashboard/guest-lecturers'
              : '/dashboard/lecturers'
          }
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
