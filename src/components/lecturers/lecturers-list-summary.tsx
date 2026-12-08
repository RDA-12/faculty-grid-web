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
import {
  useGuestLecturerReport,
  useInternalLecturerReport,
} from '@/lib/reports/reports.hook'
import type {
  GetGuestLecturerReportQueryResult,
  GetInternalLecturerReportQueryResult,
} from '@/lib/reports/reports.query'

function ReportErrorEmpty({
  title,
  detail,
  onRetry,
}: {
  title: string
  detail: string
  onRetry: () => void
}) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CircleX />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{detail}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={onRetry}>Coba lagi</Button>
      </EmptyContent>
    </Empty>
  )
}

type InternalLecturersListSummaryProps = {
  initialData?: GetInternalLecturerReportQueryResult
}

export function InternalLecturersListSummary({
  initialData,
}: InternalLecturersListSummaryProps) {
  const { report, error, isLoading, refresh } =
    useInternalLecturerReport(initialData)

  if (error) {
    return (
      <ReportErrorEmpty
        title={error.title}
        detail={error.detail}
        onRetry={refresh}
      />
    )
  }

  if (isLoading) {
    return (
      <div
        className="flex flex-col gap-2 shrink-0"
        role="status"
        aria-label="Memuat ringkasan dosen tetap"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-24 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-44 rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  const academicDegreeRanks = report
    ? [
        { label: 'S1', data: report.byAcademicDegree.bachelor },
        { label: 'S2', data: report.byAcademicDegree.master },
        { label: 'S3', data: report.byAcademicDegree.doctorate },
      ]
    : []

  const topFacultyRanks =
    report?.topFaculties.map((item) => ({
      label: item.name,
      data: item.count,
    })) ?? []

  const topProgramRanks =
    report?.topPrograms.map((item) => ({
      label: item.name,
      data: item.count,
    })) ?? []

  return (
    <div className="flex flex-col gap-2 shrink-0">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <SingleMetricCard
          label="Total dosen tetap"
          data={report?.total.toString() ?? null}
        />
        <SingleMetricCard
          label="Dosen ASN"
          data={report?.byEmploymentStatus.asn.toString() ?? null}
        />
        <SingleMetricCard
          label="Dosen militer"
          data={report?.byEmploymentStatus.military.toString() ?? null}
        />
        <SingleMetricCard
          label="Dosen kontrak"
          data={report?.byEmploymentStatus.contract.toString() ?? null}
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
        <TopRankMetricCard
          label="Pendidikan terakhir"
          ranks={academicDegreeRanks}
        />
        <TopRankMetricCard label="Fakultas teratas" ranks={topFacultyRanks} />
        <TopRankMetricCard
          label="Program studi teratas"
          ranks={topProgramRanks}
        />
      </div>
    </div>
  )
}

type GuestLecturersListSummaryProps = {
  initialData?: GetGuestLecturerReportQueryResult
}

export function GuestLecturersListSummary({
  initialData,
}: GuestLecturersListSummaryProps) {
  const { report, error, isLoading, refresh } =
    useGuestLecturerReport(initialData)

  if (error) {
    return (
      <ReportErrorEmpty
        title={error.title}
        detail={error.detail}
        onRetry={refresh}
      />
    )
  }

  if (isLoading) {
    return (
      <div
        className="grid grid-cols-2 lg:grid-cols-4 gap-2 shrink-0"
        role="status"
        aria-label="Memuat ringkasan dosen tamu"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-24 rounded-2xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 shrink-0">
      <SingleMetricCard
        label="Total dosen tamu"
        data={report?.total.toString() ?? null}
      />
      <SingleMetricCard
        label="S1 - Sarjana"
        data={report?.byAcademicDegree.bachelor.toString() ?? null}
      />
      <SingleMetricCard
        label="S2 - Magister"
        data={report?.byAcademicDegree.master.toString() ?? null}
      />
      <SingleMetricCard
        label="S3 - Doktor"
        data={report?.byAcademicDegree.doctorate.toString() ?? null}
      />
    </div>
  )
}
