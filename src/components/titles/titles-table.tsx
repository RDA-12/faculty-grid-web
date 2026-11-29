'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { TitleScope, type Title } from '@/lib/titles/titles.types'
import RowActions from '../common/row-actions'
import { useDeleteTitle } from '@/lib/titles/titles.hook'
import { toast } from 'sonner'
import { useRef } from 'react'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { UpdateDialog, useUpdateDialog } from '../common/update-dialog'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import TitleForm from './title-form'

const TITLE_SCOPE_LABELS: Record<TitleScope, string> = {
  [TitleScope.faculty]: 'Fakultas',
  [TitleScope.program]: 'Program Studi',
}

const columnHelper = createColumnHelper<DefaultTableFeatures, Title>()

const createColumns = ({
  isDeleting,
  onQuickUpdateClicked,
  onDeleteClicked,
}: {
  isDeleting: (title: Title) => boolean
  onQuickUpdateClicked?: (title: Title) => void
  onDeleteClicked?: (title: Title) => void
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
          isDeleting={isDeleting(row.original)}
          onQuickUpdateClicked={() => {
            if (onQuickUpdateClicked) {
              onQuickUpdateClicked(row.original)
            }
          }}
          onDeleteClicked={() => {
            if (onDeleteClicked) {
              onDeleteClicked(row.original)
            }
          }}
        />
      ),
    }),
  ])

type TitlesTableProps = {
  titles: Title[]
}

export default function TitlesTable({ titles }: TitlesTableProps) {
  // Track title id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteTitle, pendingDeletion } = useDeleteTitle((title, data) => {
    const loadingToastId = pendingDeletionRecord.current[title.id]
    toast.dismiss(loadingToastId)
    if (data.data) {
      toast.success(`${title.name} berhasil dihapus`)
    }
    if (data.error) {
      toast.error(data.error.title, { description: data.error.detail })
    }
  })

  const titleDeleteDialogController = useDeleteDialog<Title>({
    onDeleted(t) {
      const toastId = toast.loading(`Menghapus ${t.name}...`)
      pendingDeletionRecord.current[t.id] = toastId
      deleteTitle(t)
    },
  })

  const titleUpdateDialogController = useUpdateDialog<Title>()

  const columns = createColumns({
    isDeleting: (t) => pendingDeletion.includes(t),
    onQuickUpdateClicked: (t) => {
      titleUpdateDialogController.open(t)
    },
    onDeleteClicked: (t) => {
      titleDeleteDialogController.open(t)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={titles}
        emptyMessage="Belum ada jabatan struktural yang ditambahkan"
        testId="TitlesTable"
      />

      <UpdateDialog
        controller={titleUpdateDialogController}
        title="Perbarui Jabatan Struktural"
      >
        {(t) => <TitleForm initialData={t} />}
      </UpdateDialog>

      <DeleteDialog
        controller={titleDeleteDialogController}
        accessKey="name"
        entityName="jabatan struktural"
      />
    </>
  )
}
