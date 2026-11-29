'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { TitleScope, type Title } from '@/lib/titles/titles.types'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

const TITLE_SCOPE_LABELS: Record<TitleScope, string> = {
  [TitleScope.faculty]: 'Fakultas',
  [TitleScope.program]: 'Program Studi',
}

const columnHelper = createColumnHelper<DefaultTableFeatures, Title>()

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
    header: 'Nama Jabatan',
  }),
  columnHelper.accessor('scope', {
    id: 'scope',
    header: 'Lingkup Jabatan',
    cell: ({ getValue }) => TITLE_SCOPE_LABELS[getValue()],
  }),
  columnHelper.display({
    id: 'actions',
    cell: ({ row }) => (
      <RowActions
        label={row.original.name}
        detailHref={`/dashboard/titles/${row.original.id}`}
      />
    ),
  }),
])

type TitlesTableProps = {
  titles: Title[]
}

export default function TitlesTable({ titles }: TitlesTableProps) {
  return (
    <DataTable
      columns={columns}
      data={titles}
      emptyMessage="Belum ada jabatan struktural yang ditambahkan"
      testId="TitlesTable"
    />
  )
}
