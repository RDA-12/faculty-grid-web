'use client'

import { createColumnHelper } from '@tanstack/react-table'
import type { CourseOfferingSchedule } from '@/lib/course-offering-schedules/course-offering-schedule.types'
import { useDeleteCourseOfferingSchedule } from '@/lib/course-offering-schedules/course-offering-schedules.hook'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { UpdateDialog, useUpdateDialog } from '../common/update-dialog'
import { useRef } from 'react'
import { toast } from 'sonner'
import CourseOfferingScheduleForm from './course-offering-schedule-form'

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

function formatScheduleLabel(schedule: CourseOfferingSchedule): string {
  return `${schedule.courseOffering.courseName} - ${schedule.courseOffering.name} (Pertemuan ${schedule.weekNumber})`
}

const columnHelper = createColumnHelper<
  DefaultTableFeatures,
  CourseOfferingSchedule
>()

const createColumns = ({
  isDeleting,
  onQuickUpdateClicked,
  onDeleteClicked,
}: {
  isDeleting: (schedule: CourseOfferingSchedule) => boolean
  onQuickUpdateClicked?: (schedule: CourseOfferingSchedule) => void
  onDeleteClicked?: (schedule: CourseOfferingSchedule) => void
}) =>
  columnHelper.columns([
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
          <span className="font-medium">
            Pertemuan {row.original.weekNumber}
          </span>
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
          label={formatScheduleLabel(row.original)}
          detailHref={`/dashboard/course-offering-schedules/${row.original.id}`}
          isDeleting={isDeleting(row.original)}
          onQuickUpdateClicked={() => {
            if (onQuickUpdateClicked) {
              onQuickUpdateClicked(row.original)
            }
          }}
          onDeleteClicked={() => {
            if (onDeleteClicked) {
              onDeleteClicked(row.original)
            }
          }}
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
  // Track schedule id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteCourseOfferingSchedule, pendingDeletion } =
    useDeleteCourseOfferingSchedule((schedule, data) => {
      const loadingToastId = pendingDeletionRecord.current[schedule.id]
      toast.dismiss(loadingToastId)
      if (data.data) {
        toast.success(`${formatScheduleLabel(schedule)} berhasil dihapus`)
      }
      if (data.error) {
        toast.error(data.error.title, { description: data.error.detail })
      }
    })

  const scheduleDeleteDialogController =
    useDeleteDialog<CourseOfferingSchedule>({
      onDeleted(schedule) {
        const toastId = toast.loading(
          `Menghapus ${formatScheduleLabel(schedule)}...`,
        )
        pendingDeletionRecord.current[schedule.id] = toastId
        deleteCourseOfferingSchedule(schedule)
      },
    })

  const scheduleUpdateDialogController =
    useUpdateDialog<CourseOfferingSchedule>()

  const columns = createColumns({
    isDeleting: (schedule) => pendingDeletion.includes(schedule),
    onQuickUpdateClicked: (schedule) => {
      scheduleUpdateDialogController.open(schedule)
    },
    onDeleteClicked: (schedule) => {
      scheduleDeleteDialogController.open(schedule)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={courseOfferingSchedules}
        emptyMessage="Belum ada jadwal perkuliahan yang ditambahkan"
        testId="CourseOfferingSchedulesTable"
      />

      <UpdateDialog
        controller={scheduleUpdateDialogController}
        title="Perbarui Jadwal Perkuliahan"
      >
        {(schedule) => <CourseOfferingScheduleForm initialData={schedule} />}
      </UpdateDialog>

      <DeleteDialog
        controller={scheduleDeleteDialogController}
        accessKey={formatScheduleLabel}
        entityName="jadwal perkuliahan"
      />
    </>
  )
}
