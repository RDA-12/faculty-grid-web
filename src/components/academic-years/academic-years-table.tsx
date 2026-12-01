'use client'

import { createColumnHelper } from '@tanstack/react-table'
import {
  AcademicYearStatus,
  type AcademicYear,
} from '@/lib/academic-years/academic-year.types'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

const ACADEMIC_YEAR_STATUS_LABELS: Record<AcademicYearStatus, string> = {
  [AcademicYearStatus.planned]: 'Direncanakan',
  [AcademicYearStatus.active]: 'Aktif',
  [AcademicYearStatus.archived]: 'Diarsipkan',
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function formatDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr)
  if (!match) return dateStr
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  return dateFormatter.format(new Date(Date.UTC(year, month - 1, day)))
}

const columnHelper = createColumnHelper<DefaultTableFeatures, AcademicYear>()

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
    header: 'Nama Tahun Akademik',
  }),
  columnHelper.accessor('startDate', {
    id: 'startDate',
    header: 'Tanggal Mulai',
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  columnHelper.accessor('endDate', {
    id: 'endDate',
    header: 'Tanggal Selesai',
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  columnHelper.accessor('status', {
    id: 'status',
    header: 'Status',
    cell: ({ getValue }) => ACADEMIC_YEAR_STATUS_LABELS[getValue()],
  }),
  columnHelper.display({
    id: 'actions',
    cell: ({ row }) => (
      <RowActions
        label={row.original.name}
        detailHref={`/dashboard/academic-years/${row.original.id}`}
      />
    ),
  }),
])

type AcademicYearsTableProps = {
  academicYears: AcademicYear[]
}

export default function AcademicYearsTable({
  academicYears,
}: AcademicYearsTableProps) {
  return (
    <DataTable
      columns={columns}
      data={academicYears}
      emptyMessage="Belum ada tahun akademik yang ditambahkan"
      testId="AcademicYearsTable"
    />
  )
}
