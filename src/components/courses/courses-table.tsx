'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { CourseType, type Course } from '@/lib/courses/course.types'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

const COURSE_TYPE_LABELS: Record<CourseType, string> = {
  [CourseType.mandatory]: 'Wajib',
  [CourseType.elective]: 'Pilihan',
}

const columnHelper = createColumnHelper<DefaultTableFeatures, Course>()

const columns = columnHelper.columns([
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
    cell: ({ getValue }) => COURSE_TYPE_LABELS[getValue()],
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
      />
    ),
  }),
])

type CoursesTableProps = {
  courses: Course[]
}

export default function CoursesTable({ courses }: CoursesTableProps) {
  return (
    <DataTable
      columns={columns}
      data={courses}
      emptyMessage="Belum ada mata kuliah yang ditambahkan"
      testId="CoursesTable"
    />
  )
}
