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
import { useCallback, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { AcademicYearsQueryParams } from '@/lib/academic-years/academic-years.schema'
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

type AcademicYearsListProps = {
  initial?: GetAcademicYearsQueryResult
  params?: AcademicYearsQueryParams
}

export default function AcademicYearsList({
  initial,
  params,
}: AcademicYearsListProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { academicYears, error, refresh } = useAcademicYears(initial, params)

  const nextPageLink = useCallback(() => {
    if (!academicYears?.pagination) return null
    if (
      academicYears.pagination.total / academicYears.pagination.pageSize <=
      academicYears.pagination.page
    )
      return null
    const newParams = createQueryString(searchParams, [
      {
        key: 'page',
        value: (academicYears.pagination.page + 1).toString(),
      },
    ])
    return `/dashboard/academic-years?${newParams}` satisfies Route
  }, [academicYears, searchParams])

  const prevPageLink = useCallback(() => {
    if (!academicYears?.pagination) return null
    if (academicYears.pagination.page <= 1) return null
    const newParams = createQueryString(searchParams, [
      {
        key: 'page',
        value: (academicYears.pagination.page - 1).toString(),
      },
    ])
    return `/dashboard/academic-years?${newParams}` satisfies Route
  }, [academicYears, searchParams])

  useEffect(() => {
    if (error?.status !== 401) return
    router.replace('/api/auth/logout')
  }, [error, router])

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
        <div className="flex flex-row justify-end gap-4 shrink-0">
          <Field orientation="horizontal" className="w-fit">
            <FieldLabel htmlFor="select-rows-per-page">
              Data per halaman
            </FieldLabel>
            <Select
              defaultValue="10"
              value={academicYears.pagination.pageSize.toString()}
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
                router.push(`/dashboard/academic-years?${newParams}`)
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
