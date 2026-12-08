'use client'

import { createColumnHelper } from '@tanstack/react-table'
import {
  CourseDeliveryType,
  CourseType,
  type Course,
} from '@/lib/courses/course.types'
import RowActions from '../common/row-actions'
import { useDeleteCourse } from '@/lib/courses/courses.hook'
import { toast } from 'sonner'
import { useRef } from 'react'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { UpdateDialog, useUpdateDialog } from '../common/update-dialog'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import CourseForm from './course-form'

const COURSE_TYPE_LABELS: Record<CourseType, string> = {
  [CourseType.mandatory]: 'Wajib',
  [CourseType.elective]: 'Pilihan',
}

const COURSE_DELIVERY_TYPE_LABELS: Record<CourseDeliveryType, string> = {
  [CourseDeliveryType.theory]: 'Teori',
  [CourseDeliveryType.labwork]: 'Praktikum',
}

const columnHelper = createColumnHelper<DefaultTableFeatures, Course>()

const createColumns = ({
  isDeleting,
  onQuickUpdateClicked,
  onDeleteClicked,
}: {
  isDeleting: (course: Course) => boolean
  onQuickUpdateClicked?: (course: Course) => void
  onDeleteClicked?: (course: Course) => void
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
    columnHelper.accessor('code', {
      id: 'code',
      header: 'Kode',
    }),
    columnHelper.accessor('name', {
      id: 'name',
      header: 'Nama Mata Kuliah',
    }),
    columnHelper.accessor('courseType', {
      id: 'courseType',
      header: 'Jenis',
      cell: ({ row }) =>
        `${COURSE_TYPE_LABELS[row.original.courseType]} (${COURSE_DELIVERY_TYPE_LABELS[row.original.deliveryType]})`,
    }),
    columnHelper.display({
      id: 'semesterCredits',
      header: 'Semester (SKS)',
      cell: ({ row }) => `${row.original.semester} (${row.original.credits})`,
    }),
    columnHelper.display({
      id: 'actions',
      cell: ({ row }) => (
        <RowActions
          label={row.original.name}
          detailHref={`/dashboard/courses/${row.original.id}`}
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

type CoursesTableProps = {
  courses: Course[]
}

export default function CoursesTable({ courses }: CoursesTableProps) {
  // Track course id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteCourse, pendingDeletion } = useDeleteCourse((course, data) => {
    const loadingToastId = pendingDeletionRecord.current[course.id]
    toast.dismiss(loadingToastId)
    if (data.data) {
      toast.success(`${course.name} berhasil dihapus`)
    }
    if (data.error) {
      toast.error(data.error.title, { description: data.error.detail })
    }
  })

  const courseDeleteDialogController = useDeleteDialog<Course>({
    onDeleted(c) {
      const toastId = toast.loading(`Menghapus ${c.name}...`)
      pendingDeletionRecord.current[c.id] = toastId
      deleteCourse(c)
    },
  })

  const courseUpdateDialogController = useUpdateDialog<Course>()

  const columns = createColumns({
    isDeleting: (c) => pendingDeletion.includes(c),
    onQuickUpdateClicked: (c) => {
      courseUpdateDialogController.open(c)
    },
    onDeleteClicked: (c) => {
      courseDeleteDialogController.open(c)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={courses}
        emptyMessage="Belum ada mata kuliah yang ditambahkan"
        testId="CoursesTable"
      />

      <UpdateDialog
        controller={courseUpdateDialogController}
        title="Perbarui Mata Kuliah"
      >
        {(c) => <CourseForm initialData={c} />}
      </UpdateDialog>

      <DeleteDialog
        controller={courseDeleteDialogController}
        accessKey="name"
        entityName="mata kuliah"
      />
    </>
  )
}
