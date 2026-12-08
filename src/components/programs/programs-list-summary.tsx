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
import { useProgramReport } from '@/lib/reports/reports.hook'
import type { GetProgramReportQueryResult } from '@/lib/reports/reports.query'

type ProgramsListSummaryProps = {
  initialData?: GetProgramReportQueryResult
}

export default function ProgramsListSummary({
  initialData,
}: ProgramsListSummaryProps) {
  const { report, error, isLoading, refresh } = useProgramReport(initialData)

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
        aria-label="Memuat ringkasan program studi"
      >
        <div className="grid grid-cols-2 gap-2 lg:col-span-2">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-50 rounded-2xl" />
      </div>
    )
  }

  const degreeLevelRanks = report
    ? [
        { label: 'S1', data: report.programsByDegreeLevel.bachelor },
        { label: 'S2', data: report.programsByDegreeLevel.master },
        { label: 'S3', data: report.programsByDegreeLevel.doctorate },
      ]
    : []

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 shrink-0">
      <div className="grid grid-cols-2 gap-2 lg:col-span-2">
        <SingleMetricCard
          label="Total program studi"
          data={report?.totalPrograms.toString() ?? null}
        />
        <SingleMetricCard
          label="Total mata kuliah"
          data={report?.totalCourses.toString() ?? null}
        />
        <SingleMetricCard
          label="Total dosen"
          data={report?.totalInternalLecturers.toString() ?? null}
        />
        <SingleMetricCard
          label="Total staff"
          data={report?.totalProgramStaff.toString() ?? null}
        />
      </div>
      <TopRankMetricCard
        label="Program studi per tingkat pendidikan"
        ranks={degreeLevelRanks}
      />
    </div>
  )
}
