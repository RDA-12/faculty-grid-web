'use client'

import { createColumnHelper } from '@tanstack/react-table'
import {
  AcademicYearStatus,
  type AcademicYear,
} from '@/lib/academic-years/academic-year.types'
import { useDeleteAcademicYear } from '@/lib/academic-years/academic-years.hook'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { UpdateDialog, useUpdateDialog } from '../common/update-dialog'
import { useRef } from 'react'
import { toast } from 'sonner'
import AcademicYearForm from './academic-year-form'

const ACADEMIC_YEAR_STATUS_LABELS: Record<AcademicYearStatus, string> = {
  [AcademicYearStatus.planned]: 'Direncanakan',
  [AcademicYearStatus.active]: 'Aktif',
  [AcademicYearStatus.archived]: 'Diarsipkan',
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

const columnHelper = createColumnHelper<DefaultTableFeatures, AcademicYear>()

const createColumns = ({
  isDeleting,
  onQuickUpdateClicked,
  onDeleteClicked,
}: {
  isDeleting: (academicYear: AcademicYear) => boolean
  onQuickUpdateClicked?: (academicYear: AcademicYear) => void
  onDeleteClicked?: (academicYear: AcademicYear) => void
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
      header: 'Nama Tahun Akademik',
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
      cell: ({ getValue }) => ACADEMIC_YEAR_STATUS_LABELS[getValue()],
    }),
    columnHelper.display({
      id: 'actions',
      cell: ({ row }) => {
        const canDelete = row.original.status === AcademicYearStatus.planned
        return (
          <RowActions
            label={row.original.name}
            detailHref={`/dashboard/academic-years/${row.original.id}`}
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

type AcademicYearsTableProps = {
  academicYears: AcademicYear[]
}

export default function AcademicYearsTable({
  academicYears,
}: AcademicYearsTableProps) {
  // Track academic year id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteAcademicYear, pendingDeletion } = useDeleteAcademicYear(
    (academicYear, data) => {
      const loadingToastId = pendingDeletionRecord.current[academicYear.id]
      toast.dismiss(loadingToastId)
      if (data.data) {
        toast.success(`${academicYear.name} berhasil dihapus`)
      }
      if (data.error) {
        toast.error(data.error.title, { description: data.error.detail })
      }
    },
  )

  const academicYearDeleteDialogController = useDeleteDialog<AcademicYear>({
    onDeleted(academicYear) {
      const toastId = toast.loading(`Menghapus ${academicYear.name}...`)
      pendingDeletionRecord.current[academicYear.id] = toastId
      deleteAcademicYear(academicYear)
    },
  })

  const academicYearUpdateDialogController = useUpdateDialog<AcademicYear>()

  const columns = createColumns({
    isDeleting: (academicYear) => pendingDeletion.includes(academicYear),
    onQuickUpdateClicked: (academicYear) => {
      academicYearUpdateDialogController.open(academicYear)
    },
    onDeleteClicked: (academicYear) => {
      academicYearDeleteDialogController.open(academicYear)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={academicYears}
        emptyMessage="Belum ada tahun akademik yang ditambahkan"
        testId="AcademicYearsTable"
      />

      <UpdateDialog
        controller={academicYearUpdateDialogController}
        title="Perbarui Tahun Akademik"
      >
        {(academicYear) => <AcademicYearForm initialData={academicYear} />}
      </UpdateDialog>

      <DeleteDialog
        controller={academicYearDeleteDialogController}
        accessKey="name"
        entityName="tahun akademik"
      />
    </>
  )
}
