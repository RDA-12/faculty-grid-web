'use client'

import { createColumnHelper } from '@tanstack/react-table'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import RowActions from '../common/row-actions'
import { useDeleteFunctionalTitle } from '@/lib/functional-titles/functional-titles.hook'
import { toast } from 'sonner'
import { useRef } from 'react'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

const columnHelper = createColumnHelper<DefaultTableFeatures, FunctionalTitle>()

const createColumns = ({
  isDeleting,
  onDeleteClicked,
}: {
  isDeleting: (functionalTitle: FunctionalTitle) => boolean
  onDeleteClicked?: (functionalTitle: FunctionalTitle) => void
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
      header: 'Nama Jabatan Fungsional',
    }),
    columnHelper.display({
      id: 'actions',
      cell: ({ row }) => (
        <RowActions
          label={row.original.name}
          detailHref={`/dashboard/functional-titles/${row.original.id}`}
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

type FunctionalTitlesTableProps = {
  functionalTitles: FunctionalTitle[]
}

export default function FunctionalTitlesTable({
  functionalTitles,
}: FunctionalTitlesTableProps) {
  // Track functional title id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteFunctionalTitle, pendingDeletion } = useDeleteFunctionalTitle(
    (functionalTitle, data) => {
      const loadingToastId = pendingDeletionRecord.current[functionalTitle.id]
      toast.dismiss(loadingToastId)
      if (data.data) {
        toast.success(`${functionalTitle.name} berhasil dihapus`)
      }
      if (data.error) {
        toast.error(data.error.title, { description: data.error.detail })
      }
    },
  )

  const functionalTitleDeleteDialogController =
    useDeleteDialog<FunctionalTitle>({
      onDeleted(ft) {
        const toastId = toast.loading(`Menghapus ${ft.name}...`)
        pendingDeletionRecord.current[ft.id] = toastId
        deleteFunctionalTitle(ft)
      },
    })

  const columns = createColumns({
    isDeleting: (ft) => pendingDeletion.includes(ft),
    onDeleteClicked: (ft) => {
      functionalTitleDeleteDialogController.open(ft)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={functionalTitles}
        emptyMessage="Belum ada jabatan fungsional yang ditambahkan"
        testId="FunctionalTitlesTable"
      />

      <DeleteDialog
        controller={functionalTitleDeleteDialogController}
        accessKey="name"
        entityName="jabatan fungsional"
      />
    </>
  )
}
