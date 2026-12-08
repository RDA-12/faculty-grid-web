'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { CohortStatus, type Cohort } from '@/lib/cohorts/cohort.types'
import { useDeleteCohort } from '@/lib/cohorts/cohorts.hook'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { useRef } from 'react'
import { toast } from 'sonner'

const COHORT_STATUS_LABELS: Record<CohortStatus, string> = {
  [CohortStatus.active]: 'Aktif',
  [CohortStatus.graduated]: 'Lulus',
}

const columnHelper = createColumnHelper<DefaultTableFeatures, Cohort>()

const createColumns = ({
  isDeleting,
  onDeleteClicked,
}: {
  isDeleting: (cohort: Cohort) => boolean
  onDeleteClicked?: (cohort: Cohort) => void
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

type CohortsTableProps = {
  cohorts: Cohort[]
}

export default function CohortsTable({ cohorts }: CohortsTableProps) {
  // Track cohort id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteCohort, pendingDeletion } = useDeleteCohort((cohort, data) => {
    const loadingToastId = pendingDeletionRecord.current[cohort.id]
    toast.dismiss(loadingToastId)
    if (data.data) {
      toast.success(`${cohort.name} berhasil dihapus`)
    }
    if (data.error) {
      toast.error(data.error.title, { description: data.error.detail })
    }
  })

  const cohortDeleteDialogController = useDeleteDialog<Cohort>({
    onDeleted(cohort) {
      const toastId = toast.loading(`Menghapus ${cohort.name}...`)
      pendingDeletionRecord.current[cohort.id] = toastId
      deleteCohort(cohort)
    },
  })

  const columns = createColumns({
    isDeleting: (cohort) => pendingDeletion.includes(cohort),
    onDeleteClicked: (cohort) => {
      cohortDeleteDialogController.open(cohort)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={cohorts}
        emptyMessage="Belum ada angkatan yang ditambahkan"
        testId="CohortsTable"
      />

      <DeleteDialog
        controller={cohortDeleteDialogController}
        accessKey="name"
        entityName="angkatan"
      />
    </>
  )
}
