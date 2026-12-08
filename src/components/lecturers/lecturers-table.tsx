'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { LecturerType, type Lecturer } from '@/lib/lecturers/lecturer.types'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import RowActions from '../common/row-actions'
import { useDeleteLecturer } from '@/lib/lecturers/lecturers.hook'
import { toast } from 'sonner'
import { useRef } from 'react'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { UpdateDialog, useUpdateDialog } from '../common/update-dialog'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import LecturerForm from './lecturer-form'

const EMPLOYMENT_STATUS_LABELS: Record<EmploymentStatus, string> = {
  [EmploymentStatus.asn]: 'ASN',
  [EmploymentStatus.military]: 'Militer',
  [EmploymentStatus.contract]: 'Kontrak',
}

const ACADEMIC_DEGREE_LABELS: Record<AcademicDegree, string> = {
  [AcademicDegree.bachelor]: 'S1 - Sarjana',
  [AcademicDegree.master]: 'S2 - Magister',
  [AcademicDegree.doctorate]: 'S3 - Doktor',
}

const columnHelper = createColumnHelper<DefaultTableFeatures, Lecturer>()

const createColumns = ({
  isGuest,
  isDeleting,
  onQuickUpdateClicked,
  onDeleteClicked,
}: {
  isGuest: boolean
  isDeleting: (lecturer: Lecturer) => boolean
  onQuickUpdateClicked?: (lecturer: Lecturer) => void
  onDeleteClicked?: (lecturer: Lecturer) => void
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
    columnHelper.accessor('displayName', {
      id: 'displayName',
      header: 'Nama Dosen',
    }),
    ...(!isGuest
      ? [
          columnHelper.accessor('employmentStatus', {
            id: 'employmentStatus',
            header: 'Status Kepegawaian',
            cell: ({ getValue }) => {
              const status = getValue()
              return status ? EMPLOYMENT_STATUS_LABELS[status] : '-'
            },
          }),
        ]
      : []),
    columnHelper.accessor('academicDegree', {
      id: 'academicDegree',
      header: 'Pendidikan Terakhir',
      cell: ({ getValue }) => ACADEMIC_DEGREE_LABELS[getValue()],
    }),
    columnHelper.display({
      id: 'actions',
      cell: ({ row }) => (
        <RowActions
          label={row.original.displayName}
          detailHref={
            isGuest
              ? `/dashboard/guest-lecturers/${row.original.id}`
              : `/dashboard/lecturers/${row.original.id}`
          }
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

type LecturersTableProps = {
  lecturers: Lecturer[]
  lecturerType?: LecturerType
}

export default function LecturersTable({
  lecturers,
  lecturerType = LecturerType.internal,
}: LecturersTableProps) {
  const isGuest = lecturerType === LecturerType.guest
  // Track lecturer id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteLecturer, pendingDeletion } = useDeleteLecturer(
    (lecturer, data) => {
      const loadingToastId = pendingDeletionRecord.current[lecturer.id]
      toast.dismiss(loadingToastId)
      if (data.data) {
        toast.success(`${lecturer.displayName} berhasil dihapus`)
      }
      if (data.error) {
        toast.error(data.error.title, { description: data.error.detail })
      }
    },
  )

  const lecturerDeleteDialogController = useDeleteDialog<Lecturer>({
    onDeleted(l) {
      const toastId = toast.loading(`Menghapus ${l.displayName}...`)
      pendingDeletionRecord.current[l.id] = toastId
      deleteLecturer(l)
    },
  })

  const lecturerUpdateDialogController = useUpdateDialog<Lecturer>()

  const columns = createColumns({
    isGuest,
    isDeleting: (l) => pendingDeletion.includes(l),
    onQuickUpdateClicked: (l) => {
      lecturerUpdateDialogController.open(l)
    },
    onDeleteClicked: (l) => {
      lecturerDeleteDialogController.open(l)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={lecturers}
        emptyMessage={
          isGuest
            ? 'Belum ada dosen tamu yang ditambahkan'
            : 'Belum ada dosen yang ditambahkan'
        }
        testId="LecturersTable"
      />

      <UpdateDialog
        controller={lecturerUpdateDialogController}
        title={isGuest ? 'Perbarui Dosen Tamu' : 'Perbarui Dosen'}
      >
        {(l) => <LecturerForm initialData={l} lecturerType={lecturerType} />}
      </UpdateDialog>

      <DeleteDialog
        controller={lecturerDeleteDialogController}
        accessKey="displayName"
        entityName={isGuest ? 'dosen tamu' : 'dosen'}
      />
    </>
  )
}
