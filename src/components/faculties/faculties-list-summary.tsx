'use client'

import { CircleX } from 'lucide-react'
import { SingleMetricCard } from '../common/metric-card'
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
import { useFacultyReport } from '@/lib/reports/reports.hook'
import type { GetFacultyReportQueryResult } from '@/lib/reports/reports.query'

type FacultiesListSummaryProps = {
  initialData?: GetFacultyReportQueryResult
}

export default function FacultiesListSummary({
  initialData,
}: FacultiesListSummaryProps) {
  const { report, error, isLoading, refresh } = useFacultyReport(initialData)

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
        className="flex gap-2 shrink-0"
        role="status"
        aria-label="Memuat ringkasan fakultas"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="flex-1 h-24 rounded-2xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="flex gap-2 shrink-0">
      <SingleMetricCard
        label="Total fakultas"
        data={report?.totalFaculties.toString() ?? null}
        className="flex-1"
      />
      <SingleMetricCard
        label="Total program studi"
        data={report?.totalPrograms.toString() ?? null}
        className="flex-1"
      />
      <SingleMetricCard
        label="Total dosen"
        data={report?.totalInternalLecturers.toString() ?? null}
        className="flex-1"
      />
      <SingleMetricCard
        label="Total staff"
        data={report?.totalStaff.toString() ?? null}
        className="flex-1"
      />
    </div>
  )
}
