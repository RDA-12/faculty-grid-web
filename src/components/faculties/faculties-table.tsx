'use client'

import { createColumnHelper } from '@tanstack/react-table'
import type { Faculty } from '@/lib/faculties/faculty.types'
import RowActions from '../common/row-actions'
import { useDeleteFaculty } from '@/lib/faculties/faculties.hook'
import { toast } from 'sonner'
import { useRef } from 'react'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { UpdateDialog, useUpdateDialog } from '../common/update-dialog'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import FacultyForm from './faculty-form'

const columnHelper = createColumnHelper<DefaultTableFeatures, Faculty>()

const createColumns = ({
  isDeleting,
  onQuickUpdateClicked,
  onDeleteClicked,
}: {
  isDeleting: (faculty: Faculty) => boolean
  onQuickUpdateClicked?: (faculty: Faculty) => void
  onDeleteClicked?: (faculty: Faculty) => void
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
      header: 'Nama Fakultas',
    }),
    columnHelper.display({
      id: 'actions',
      cell: ({ row }) => (
        <RowActions
          label={row.original.name}
          detailHref={`/dashboard/faculties/${row.original.id}`}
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

type FacultiesTableProps = {
  faculties: Faculty[]
}

export default function FacultiesTable({ faculties }: FacultiesTableProps) {
  // Track faculty id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteFaculty, pendingDeletion } = useDeleteFaculty(
    (faculty, data) => {
      const loadingToastId = pendingDeletionRecord.current[faculty.id]
      toast.dismiss(loadingToastId)
      if (data.data) {
        toast.success(`${faculty.name} berhasil dihapus`)
      }
      if (data.error) {
        toast.error(data.error.title, { description: data.error.detail })
      }
    },
  )

  const facultyDeleteDialogController = useDeleteDialog<Faculty>({
    onDeleted(f) {
      const toastId = toast.loading(`Menghapus ${f.name}...`)
      pendingDeletionRecord.current[f.id] = toastId
      deleteFaculty(f)
    },
  })

  const facultyUpdateDialogController = useUpdateDialog<Faculty>()

  const columns = createColumns({
    isDeleting: (f) => pendingDeletion.includes(f),
    onQuickUpdateClicked: (f) => {
      facultyUpdateDialogController.open(f)
    },
    onDeleteClicked: (f) => {
      facultyDeleteDialogController.open(f)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={faculties}
        emptyMessage="Belum ada fakultas yang ditambahkan"
        testId="FacultiesTable"
      />

      <UpdateDialog
        controller={facultyUpdateDialogController}
        title="Perbarui Fakultas"
      >
        {(f) => <FacultyForm initialData={f} />}
      </UpdateDialog>

      <DeleteDialog
        controller={facultyDeleteDialogController}
        accessKey="name"
        entityName="fakultas"
      />
    </>
  )
}
