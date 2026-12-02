'use client'

import { createColumnHelper } from '@tanstack/react-table'
import type { CourseOffering } from '@/lib/course-offerings/course-offering.types'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

const columnHelper = createColumnHelper<DefaultTableFeatures, CourseOffering>()

const columns = columnHelper.columns([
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
  return (
    <DataTable
      columns={columns}
      data={courseOfferings}
      emptyMessage="Belum ada kelas perkuliahan yang ditambahkan"
      testId="CourseOfferingsTable"
    />
  )
}
