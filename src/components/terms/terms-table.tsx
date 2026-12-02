'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { TermStatus, type Term } from '@/lib/terms/term.types'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

const TERM_STATUS_LABELS: Record<TermStatus, string> = {
  [TermStatus.planned]: 'Direncanakan',
  [TermStatus.active]: 'Aktif',
  [TermStatus.archived]: 'Diarsipkan',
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

const columnHelper = createColumnHelper<DefaultTableFeatures, Term>()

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
    header: 'Nama Semester',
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
    cell: ({ getValue }) => TERM_STATUS_LABELS[getValue()],
  }),
  columnHelper.display({
    id: 'actions',
    cell: ({ row }) => (
      <RowActions
        label={row.original.name}
        detailHref={`/dashboard/terms/${row.original.id}`}
      />
    ),
  }),
])

type TermsTableProps = {
  terms: Term[]
}

export default function TermsTable({ terms }: TermsTableProps) {
  return (
    <DataTable
      columns={columns}
      data={terms}
      emptyMessage="Belum ada semester yang ditambahkan"
      testId="TermsTable"
    />
  )
}
