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
import { useRouter } from 'next/navigation'
import type { RoomsQueryParams } from '@/lib/rooms/rooms.schema'
import { ListPagination } from '../common/list-pagination'

type RoomsListProps = {
  initial?: GetRoomsQueryResult
  params?: RoomsQueryParams
}

export default function RoomsList({ initial, params }: RoomsListProps) {
  const router = useRouter()
  const { rooms, error, refresh } = useRooms(initial, params, {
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

  if (rooms) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <RoomsTable rooms={rooms.data} />
        <ListPagination
          pagination={rooms.pagination}
          basePath="/dashboard/rooms"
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
