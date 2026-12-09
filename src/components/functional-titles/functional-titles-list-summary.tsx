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
import { useFunctionalTitleReport } from '@/lib/reports/reports.hook'
import type { GetFunctionalTitleReportQueryResult } from '@/lib/reports/reports.query'

type FunctionalTitlesListSummaryProps = {
  initialData?: GetFunctionalTitleReportQueryResult
}

export default function FunctionalTitlesListSummary({
  initialData,
}: FunctionalTitlesListSummaryProps) {
  const { report, error, isLoading, refresh } =
    useFunctionalTitleReport(initialData)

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
        className="grid grid-cols-1 lg:grid-cols-3 gap-2 shrink-0"
        role="status"
        aria-label="Memuat ringkasan jabatan fungsional"
      >
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-44 rounded-2xl" />
        ))}
      </div>
    )
  }

  const topLecturerFunctionalTitles =
    report?.topLecturerFunctionalTitles.map((item) => ({
      label: item.name,
      data: item.count,
    })) ?? []

  const topStaffFunctionalTitles =
    report?.topStaffFunctionalTitles.map((item) => ({
      label: item.name,
      data: item.count,
    })) ?? []

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 shrink-0">
      <SingleMetricCard
        label="Total jabatan fungsional"
        data={report?.totalFunctionalTitles.toString() ?? null}
      />
      <TopRankMetricCard
        label="Jabatan fungsional dosen teratas"
        ranks={topLecturerFunctionalTitles}
      />
      <TopRankMetricCard
        label="Jabatan fungsional staff teratas"
        ranks={topStaffFunctionalTitles}
      />
    </div>
  )
}
