'use client'

import { createColumnHelper } from '@tanstack/react-table'
import type { CourseOffering } from '@/lib/course-offerings/course-offering.types'
import { useDeleteCourseOffering } from '@/lib/course-offerings/course-offerings.hook'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { useRef } from 'react'
import { toast } from 'sonner'

const columnHelper = createColumnHelper<DefaultTableFeatures, CourseOffering>()

const createColumns = ({
  isDeleting,
  onDeleteClicked,
}: {
  isDeleting: (courseOffering: CourseOffering) => boolean
  onDeleteClicked?: (courseOffering: CourseOffering) => void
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
    columnHelper.accessor('name', {
      id: 'name',
      header: 'Nama Kelas',
    }),
    columnHelper.display({
      id: 'actions',
      cell: ({ row }) => (
        <RowActions
          label={row.original.name}
          detailHref={`/dashboard/course-offerings/${row.original.id}`}
          isDeleting={isDeleting(row.original)}
          onDeleteClicked={() => {
            if (onDeleteClicked) {
              onDeleteClicked(row.original)
            }
          }}
        />
      ),
    }),
  ])

type CourseOfferingsTableProps = {
  courseOfferings: CourseOffering[]
}

export default function CourseOfferingsTable({
  courseOfferings,
}: CourseOfferingsTableProps) {
  // Track course offering id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteCourseOffering, pendingDeletion } = useDeleteCourseOffering(
    (courseOffering, data) => {
      const loadingToastId = pendingDeletionRecord.current[courseOffering.id]
      toast.dismiss(loadingToastId)
      if (data.data) {
        toast.success(`${courseOffering.name} berhasil dihapus`)
      }
      if (data.error) {
        toast.error(data.error.title, { description: data.error.detail })
      }
    },
  )

  const courseOfferingDeleteDialogController = useDeleteDialog<CourseOffering>({
    onDeleted(courseOffering) {
      const toastId = toast.loading(`Menghapus ${courseOffering.name}...`)
      pendingDeletionRecord.current[courseOffering.id] = toastId
      deleteCourseOffering(courseOffering)
    },
  })

  const columns = createColumns({
    isDeleting: (courseOffering) => pendingDeletion.includes(courseOffering),
    onDeleteClicked: (courseOffering) => {
      courseOfferingDeleteDialogController.open(courseOffering)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={courseOfferings}
        emptyMessage="Belum ada kelas perkuliahan yang ditambahkan"
        testId="CourseOfferingsTable"
      />

      <DeleteDialog
        controller={courseOfferingDeleteDialogController}
        accessKey="name"
        entityName="kelas perkuliahan"
      />
    </>
  )
}
