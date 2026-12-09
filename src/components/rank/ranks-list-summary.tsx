'use client'

import { CircleX } from 'lucide-react'
import { SingleMetricCard, TopRankMetricCard } from '../common/metric-card'
import { Button } from '../ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '../ui/empty'
import { Skeleton } from '../ui/skeleton'
import { useRankReport } from '@/lib/reports/reports.hook'
import type { GetRankReportQueryResult } from '@/lib/reports/reports.query'

type RanksListSummaryProps = {
  initialData?: GetRankReportQueryResult
}

export default function RanksListSummary({
  initialData,
}: RanksListSummaryProps) {
  const { report, error, isLoading, refresh } = useRankReport(initialData)

  if (error) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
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

  if (isLoading) {
    return (
      <div
        className="flex flex-col gap-2 shrink-0"
        role="status"
        aria-label="Memuat ringkasan pangkat/golongan"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-24 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
          {Array.from({ length: 2 }, (_, index) => (
            <Skeleton key={index} className="h-44 rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  const topLecturerRanks =
    report?.topLecturerRanks.map((item) => ({
      label: item.name,
      data: item.count,
    })) ?? []

  const topStaffRanks =
    report?.topStaffRanks.map((item) => ({
      label: item.name,
      data: item.count,
    })) ?? []

  return (
    <div className="flex flex-col gap-2 shrink-0">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <SingleMetricCard
          label="Total pangkat/golongan"
          data={report?.totalRanks.toString() ?? null}
        />
        <SingleMetricCard
          label="Pangkat/golongan ASN"
          data={report?.ranksByType.asn.toString() ?? null}
        />
        <SingleMetricCard
          label="Pangkat/golongan militer"
          data={report?.ranksByType.military.toString() ?? null}
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        <TopRankMetricCard
          label="Pangkat/golongan dosen teratas"
          ranks={topLecturerRanks}
        />
        <TopRankMetricCard
          label="Pangkat/golongan staff teratas"
          ranks={topStaffRanks}
        />
      </div>
    </div>
  )
}
