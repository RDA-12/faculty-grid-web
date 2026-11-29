'use client'

import { createColumnHelper } from '@tanstack/react-table'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

const columnHelper = createColumnHelper<DefaultTableFeatures, FunctionalTitle>()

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
    header: 'Nama Jabatan Fungsional',
  }),
  columnHelper.display({
    id: 'actions',
    cell: ({ row }) => (
      <RowActions
        label={row.original.name}
        detailHref={`/dashboard/functional-titles/${row.original.id}`}
      />
    ),
  }),
])

type FunctionalTitlesTableProps = {
  functionalTitles: FunctionalTitle[]
}

export default function FunctionalTitlesTable({
  functionalTitles,
}: FunctionalTitlesTableProps) {
  return (
    <DataTable
      columns={columns}
      data={functionalTitles}
      emptyMessage="Belum ada jabatan fungsional yang ditambahkan"
      testId="FunctionalTitlesTable"
    />
  )
}
