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
import { useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { LecturersQueryParams } from '@/lib/lecturers/lecturers.schema'
import { Field, FieldLabel } from '../ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '../ui/pagination'
import { createQueryString } from '@/lib/utils'
import type { Route } from 'next'

function getLecturersRoute(type: LecturerType, query: string): Route {
  return type === LecturerType.guest
    ? `/dashboard/guest-lecturers?${query}`
    : `/dashboard/lecturers?${query}`
}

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
  const searchParams = useSearchParams()
  const { lecturers, error, refresh } = useLecturers(initial, effectiveParams, {
    onResult: (res) => {
      if (res.error?.status === 401) {
        router.replace('/api/auth/logout')
      }
    },
  })

  const nextPageLink = useCallback(() => {
    if (!lecturers?.pagination) return null
    if (
      lecturers.pagination.total / lecturers.pagination.pageSize <=
      lecturers.pagination.page
    )
      return null
    const newParams = createQueryString(searchParams, [
      { key: 'page', value: (lecturers.pagination.page + 1).toString() },
    ])
    return getLecturersRoute(resolvedType, newParams)
  }, [lecturers, resolvedType, searchParams])

  const prevPageLink = useCallback(() => {
    if (!lecturers?.pagination) return null
    if (lecturers.pagination.page <= 1) return null
    const newParams = createQueryString(searchParams, [
      { key: 'page', value: (lecturers.pagination.page - 1).toString() },
    ])
    return getLecturersRoute(resolvedType, newParams)
  }, [lecturers, resolvedType, searchParams])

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
        <div className="flex flex-row justify-end gap-4 shrink-0">
          <Field orientation="horizontal" className="w-fit">
            <FieldLabel htmlFor="select-rows-per-page">
              Data per halaman
            </FieldLabel>
            <Select
              defaultValue="10"
              value={lecturers.pagination.pageSize.toString()}
              onValueChange={(v) => {
                const newParams = createQueryString(searchParams, [
                  {
                    key: 'page',
                    value: '1',
                  },
                  {
                    key: 'pageSize',
                    value: v,
                  },
                ])
                router.push(getLecturersRoute(resolvedType, newParams))
              }}
            >
              <SelectTrigger className="w-20" id="select-rows-per-page">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="start">
                <SelectGroup>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Pagination className="mx-0 w-auto">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious href={prevPageLink()} text="Sebelumnya" />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext href={nextPageLink()} text="Selanjutnya" />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col justify-center items-center gap-4 min-h-0">
      <Spinner className="size-16" />
    </div>
  )
}
