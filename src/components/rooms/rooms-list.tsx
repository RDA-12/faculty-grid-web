'use client'

import RoomsTable from './rooms-table'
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
import type { GetRoomsQueryResult } from '@/lib/rooms/rooms.query'
import { useRooms } from '@/lib/rooms/rooms.hook'
import { useCallback, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { RoomsQueryParams } from '@/lib/rooms/rooms.schema'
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

type RoomsListProps = {
  initial?: GetRoomsQueryResult
  params?: RoomsQueryParams
}

export default function RoomsList({ initial, params }: RoomsListProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { rooms, error, refresh } = useRooms(initial, params)

  const nextPageLink = useCallback(() => {
    if (!rooms?.pagination) return null
    if (
      rooms.pagination.total / rooms.pagination.pageSize <=
      rooms.pagination.page
    )
      return null
    const newParams = createQueryString(searchParams, [
      {
        key: 'page',
        value: (rooms.pagination.page + 1).toString(),
      },
    ])
    return `/dashboard/rooms?${newParams}` satisfies Route
  }, [rooms, searchParams])

  const prevPageLink = useCallback(() => {
    if (!rooms?.pagination) return null
    if (rooms.pagination.page <= 1) return null
    const newParams = createQueryString(searchParams, [
      {
        key: 'page',
        value: (rooms.pagination.page - 1).toString(),
      },
    ])
    return `/dashboard/rooms?${newParams}` satisfies Route
  }, [rooms, searchParams])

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

  if (rooms) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <RoomsTable rooms={rooms.data} />
        <div className="flex flex-row justify-end gap-4 shrink-0">
          <Field orientation="horizontal" className="w-fit">
            <FieldLabel htmlFor="select-rows-per-page">
              Data per halaman
            </FieldLabel>
            <Select
              defaultValue="10"
              value={rooms.pagination.pageSize.toString()}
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
                router.push(`/dashboard/rooms?${newParams}`)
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
