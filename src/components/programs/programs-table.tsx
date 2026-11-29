'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { ProgramDegreeLevel, type Program } from '@/lib/programs/program.types'
import RowActions from '../common/row-actions'
import { useDeleteProgram } from '@/lib/programs/programs.hook'
import { toast } from 'sonner'
import { useRef } from 'react'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { UpdateDialog, useUpdateDialog } from '../common/update-dialog'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import ProgramForm from './program-form'

const DEGREE_LEVEL_LABELS: Record<ProgramDegreeLevel, string> = {
  [ProgramDegreeLevel.bachelor]: 'S1 - Sarjana',
  [ProgramDegreeLevel.master]: 'S2 - Magister',
  [ProgramDegreeLevel.doctorate]: 'S3 - Doktor',
}

const columnHelper = createColumnHelper<DefaultTableFeatures, Program>()

const createColumns = ({
  isDeleting,
  onQuickUpdateClicked,
  onDeleteClicked,
}: {
  isDeleting: (program: Program) => boolean
  onQuickUpdateClicked?: (program: Program) => void
  onDeleteClicked?: (program: Program) => void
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
      header: 'Nama Program Studi',
    }),
    columnHelper.accessor('degreeLevel', {
      id: 'degreeLevel',
      header: 'Tingkat Pendidikan',
      cell: ({ getValue }) => DEGREE_LEVEL_LABELS[getValue()],
    }),
    columnHelper.display({
      id: 'actions',
      cell: ({ row }) => (
        <RowActions
          label={row.original.name}
          detailHref={`/dashboard/programs/${row.original.id}`}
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

type ProgramsTableProps = {
  programs: Program[]
}

export default function ProgramsTable({ programs }: ProgramsTableProps) {
  // Track program id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteProgram, pendingDeletion } = useDeleteProgram(
    (program, data) => {
      const loadingToastId = pendingDeletionRecord.current[program.id]
      toast.dismiss(loadingToastId)
      if (data.data) {
        toast.success(`${program.name} berhasil dihapus`)
      }
      if (data.error) {
        toast.error(data.error.title, { description: data.error.detail })
      }
    },
  )

  const programDeleteDialogController = useDeleteDialog<Program>({
    onDeleted(p) {
      const toastId = toast.loading(`Menghapus ${p.name}...`)
      pendingDeletionRecord.current[p.id] = toastId
      deleteProgram(p)
    },
  })

  const programUpdateDialogController = useUpdateDialog<Program>()

  const columns = createColumns({
    isDeleting: (p) => pendingDeletion.includes(p),
    onQuickUpdateClicked: (p) => {
      programUpdateDialogController.open(p)
    },
    onDeleteClicked: (p) => {
      programDeleteDialogController.open(p)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={programs}
        emptyMessage="Belum ada program studi yang ditambahkan"
        testId="ProgramsTable"
      />

      <UpdateDialog
        controller={programUpdateDialogController}
        title="Perbarui Program Studi"
      >
        {(p) => <ProgramForm initialData={p} />}
      </UpdateDialog>

      <DeleteDialog
        controller={programDeleteDialogController}
        accessKey="name"
        entityName="program studi"
      />
    </>
  )
}
