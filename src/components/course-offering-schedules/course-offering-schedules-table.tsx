'use client'

import { createColumnHelper } from '@tanstack/react-table'
import type { CourseOfferingSchedule } from '@/lib/course-offering-schedules/course-offering-schedule.types'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function formatDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(dateStr)
  if (!match) return dateStr
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  return dateFormatter.format(new Date(Date.UTC(year, month - 1, day)))
}

const columnHelper = createColumnHelper<
  DefaultTableFeatures,
  CourseOfferingSchedule
>()

const columns = columnHelper.columns([
  columnHelper.display({
    id: 'number',
    header: '#',
    cell: ({ row }) => {
      const displayIndex = row.getDisplayIndex()
      return displayIndex === -1 ? '' : displayIndex + 1
    },
  }),
  columnHelper.display({
    id: 'courseOffering',
    header: 'Mata Kuliah & Kelas',
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="font-medium">
          {row.original.courseOffering.courseName}
        </span>
        <span className="text-muted-foreground text-xs">
          {row.original.courseOffering.name}
        </span>
      </div>
    ),
  }),
  columnHelper.display({
    id: 'schedule',
    header: 'Jadwal',
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="font-medium">Pertemuan {row.original.weekNumber}</span>
        <span className="text-muted-foreground text-xs">
          {formatDate(row.original.date)}, {row.original.startTime} -{' '}
          {row.original.endTime}
        </span>
      </div>
    ),
  }),
  columnHelper.accessor((row) => row.lecturer.displayName, {
    id: 'lecturer',
    header: 'Dosen',
  }),
  columnHelper.accessor((row) => row.room?.name ?? 'Dimana saja', {
    id: 'room',
    header: 'Ruangan',
  }),
  columnHelper.display({
    id: 'actions',
    cell: ({ row }) => (
      <RowActions
        label={`${row.original.courseOffering.courseName} - ${row.original.courseOffering.name} (Pertemuan ${row.original.weekNumber})`}
        detailHref={`/dashboard/course-offering-schedules/${row.original.id}`}
      />
    ),
  }),
])

type CourseOfferingSchedulesTableProps = {
  courseOfferingSchedules: CourseOfferingSchedule[]
}

export default function CourseOfferingSchedulesTable({
  courseOfferingSchedules,
}: CourseOfferingSchedulesTableProps) {
  return (
    <DataTable
      columns={columns}
      data={courseOfferingSchedules}
      emptyMessage="Belum ada jadwal perkuliahan yang ditambahkan"
      testId="CourseOfferingSchedulesTable"
    />
  )
}
