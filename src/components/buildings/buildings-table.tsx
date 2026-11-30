'use client'

import { createColumnHelper } from '@tanstack/react-table'
import type { Building } from '@/lib/buildings/building.types'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

const columnHelper = createColumnHelper<DefaultTableFeatures, Building>()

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
    header: 'Nama Gedung',
  }),
  columnHelper.display({
    id: 'actions',
    cell: ({ row }) => (
      <RowActions
        label={row.original.name}
        detailHref={`/dashboard/buildings/${row.original.id}`}
      />
    ),
  }),
])

type BuildingsTableProps = {
  buildings: Building[]
}

export default function BuildingsTable({ buildings }: BuildingsTableProps) {
  return (
    <DataTable
      columns={columns}
      data={buildings}
      emptyMessage="Belum ada gedung yang ditambahkan"
      testId="BuildingsTable"
    />
  )
}
