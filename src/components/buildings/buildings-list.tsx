'use client'

import BuildingsTable from './buildings-table'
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
import type { GetBuildingsQueryResult } from '@/lib/buildings/buildings.query'
import { useBuildings } from '@/lib/buildings/buildings.hook'
import { useRouter } from 'next/navigation'
import type { BuildingsQueryParams } from '@/lib/buildings/buildings.schema'
import { ListPagination } from '../common/list-pagination'

type BuildingsListProps = {
  initial?: GetBuildingsQueryResult
  params?: BuildingsQueryParams
}

export default function BuildingsList({ initial, params }: BuildingsListProps) {
  const router = useRouter()
  const { buildings, error, refresh } = useBuildings(initial, params, {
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

  if (buildings) {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <BuildingsTable buildings={buildings.data} />
        <ListPagination
          pagination={buildings.pagination}
          basePath="/dashboard/buildings"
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
