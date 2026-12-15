'use client'

import StaffTable from './staff-table'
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
import type { GetStaffQueryResult } from '@/lib/staff/staff.query'
import { useStaff } from '@/lib/staff/staff.hook'
import { useRouter } from 'next/navigation'
import type { StaffQueryParams } from '@/lib/staff/staff.schema'
import { ListPagination } from '../common/list-pagination'

type StaffListProps = {
  initial?: GetStaffQueryResult
  params?: StaffQueryParams
}

export default function StaffList({ initial, params }: StaffListProps) {
  const router = useRouter()
  const { staff, error, refresh } = useStaff(initial, params, {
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

  if (staff) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <StaffTable staff={staff.data} />
        <ListPagination
          pagination={staff.pagination}
          basePath="/dashboard/staff"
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
