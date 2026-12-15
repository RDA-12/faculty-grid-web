'use client'

import UsersTable from './users-table'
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
import type { GetUsersQueryResult } from '@/lib/users/users.query'
import { useUsers } from '@/lib/users/users.hook'
import { useRouter } from 'next/navigation'
import type { UsersQueryParams } from '@/lib/users/users.schema'
import { ListPagination } from '../common/list-pagination'

type UsersListProps = {
  initial?: GetUsersQueryResult
  params?: UsersQueryParams
}

export default function UsersList({ initial, params }: UsersListProps) {
  const router = useRouter()
  const { users, error, refresh } = useUsers(initial, params, {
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

  if (users) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <UsersTable users={users.data} />
        <ListPagination
          pagination={users.pagination}
          basePath="/dashboard/users"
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
