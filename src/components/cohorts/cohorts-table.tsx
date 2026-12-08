'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { CohortStatus, type Cohort } from '@/lib/cohorts/cohort.types'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

const COHORT_STATUS_LABELS: Record<CohortStatus, string> = {
  [CohortStatus.active]: 'Aktif',
  [CohortStatus.graduated]: 'Lulus',
}

const columnHelper = createColumnHelper<DefaultTableFeatures, Cohort>()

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
    header: 'Nama Angkatan',
  }),
  columnHelper.accessor('entryYear', {
    id: 'entryYear',
    header: 'Tahun Masuk',
  }),
  columnHelper.accessor('status', {
    id: 'status',
    header: 'Status',
    cell: ({ getValue }) => COHORT_STATUS_LABELS[getValue()],
  }),
  columnHelper.display({
    id: 'actions',
    cell: ({ row }) => (
      <RowActions
        label={row.original.name}
        detailHref={`/dashboard/cohorts/${row.original.id}`}
      />
    ),
  }),
])

type CohortsTableProps = {
  cohorts: Cohort[]
}

export default function CohortsTable({ cohorts }: CohortsTableProps) {
  return (
    <DataTable
      columns={columns}
      data={cohorts}
      emptyMessage="Belum ada angkatan yang ditambahkan"
      testId="CohortsTable"
    />
  )
}
