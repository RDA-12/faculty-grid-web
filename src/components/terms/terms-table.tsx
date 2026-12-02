'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { TermStatus, type Term } from '@/lib/terms/term.types'
import { useDeleteTerm } from '@/lib/terms/terms.hook'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { UpdateDialog, useUpdateDialog } from '../common/update-dialog'
import { useRef } from 'react'
import { toast } from 'sonner'
import TermForm from './term-form'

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

const createColumns = ({
  isDeleting,
  onQuickUpdateClicked,
  onDeleteClicked,
}: {
  isDeleting: (term: Term) => boolean
  onQuickUpdateClicked?: (term: Term) => void
  onDeleteClicked?: (term: Term) => void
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
      cell: ({ row }) => {
        const canDelete = row.original.status === TermStatus.planned
        return (
          <RowActions
            label={row.original.name}
            detailHref={`/dashboard/terms/${row.original.id}`}
            isDeleting={isDeleting(row.original)}
            disableDelete={!canDelete}
            onQuickUpdateClicked={() => {
              if (onQuickUpdateClicked) {
                onQuickUpdateClicked(row.original)
              }
            }}
            onDeleteClicked={() => {
              if (canDelete && onDeleteClicked) {
                onDeleteClicked(row.original)
              }
            }}
          />
        )
      },
    }),
  ])

type TermsTableProps = {
  terms: Term[]
}

export default function TermsTable({ terms }: TermsTableProps) {
  // Track term id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteTerm, pendingDeletion } = useDeleteTerm((term, data) => {
    const loadingToastId = pendingDeletionRecord.current[term.id]
    toast.dismiss(loadingToastId)
    if (data.data) {
      toast.success(`${term.name} berhasil dihapus`)
    }
    if (data.error) {
      toast.error(data.error.title, { description: data.error.detail })
    }
  })

  const termDeleteDialogController = useDeleteDialog<Term>({
    onDeleted(term) {
      const toastId = toast.loading(`Menghapus ${term.name}...`)
      pendingDeletionRecord.current[term.id] = toastId
      deleteTerm(term)
    },
  })

  const termUpdateDialogController = useUpdateDialog<Term>()

  const columns = createColumns({
    isDeleting: (term) => pendingDeletion.includes(term),
    onQuickUpdateClicked: (term) => {
      termUpdateDialogController.open(term)
    },
    onDeleteClicked: (term) => {
      termDeleteDialogController.open(term)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={terms}
        emptyMessage="Belum ada semester yang ditambahkan"
        testId="TermsTable"
      />

      <UpdateDialog
        controller={termUpdateDialogController}
        title="Perbarui Semester"
      >
        {(term) => <TermForm initialData={term} />}
      </UpdateDialog>

      <DeleteDialog
        controller={termDeleteDialogController}
        accessKey="name"
        entityName="semester"
      />
    </>
  )
}
