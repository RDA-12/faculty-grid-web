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
import { useCourseReport } from '@/lib/reports/reports.hook'
import type { GetCourseReportQueryResult } from '@/lib/reports/reports.query'

type CoursesListSummaryProps = {
  initialData?: GetCourseReportQueryResult
}

export default function CoursesListSummary({
  initialData,
}: CoursesListSummaryProps) {
  const { report, error, isLoading, refresh } = useCourseReport(initialData)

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
        aria-label="Memuat ringkasan mata kuliah"
      >
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
          {Array.from({ length: 5 }, (_, index) => (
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

  const topFaculties =
    report?.topFaculties.map((item) => ({
      label: item.name,
      data: item.count,
    })) ?? []

  const topPrograms =
    report?.topPrograms.map((item) => ({
      label: item.name,
      data: item.count,
    })) ?? []

  return (
    <div className="flex flex-col gap-2 shrink-0">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
        <SingleMetricCard
          label="Total mata kuliah"
          data={report?.totalCourses.toString() ?? null}
        />
        <SingleMetricCard
          label="Mata kuliah wajib"
          data={report?.byCourseType.mandatory.toString() ?? null}
        />
        <SingleMetricCard
          label="Mata kuliah pilihan"
          data={report?.byCourseType.elective.toString() ?? null}
        />
        <SingleMetricCard
          label="Teori"
          data={report?.byDeliveryType.theory.toString() ?? null}
        />
        <SingleMetricCard
          label="Praktikum"
          data={report?.byDeliveryType.labwork.toString() ?? null}
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        <TopRankMetricCard label="Fakultas teratas" ranks={topFaculties} />
        <TopRankMetricCard label="Program studi teratas" ranks={topPrograms} />
      </div>
    </div>
  )
}
