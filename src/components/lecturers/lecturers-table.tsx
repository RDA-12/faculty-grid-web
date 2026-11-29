'use client'

import { createColumnHelper } from '@tanstack/react-table'
import {
  AcademicDegree,
  EmploymentStatus,
  type Lecturer,
} from '@/lib/lecturers/lecturer.types'
import RowActions from '../common/row-actions'
import { useDeleteLecturer } from '@/lib/lecturers/lecturers.hook'
import { toast } from 'sonner'
import { useRef } from 'react'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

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
  isDeleting,
  onDeleteClicked,
}: {
  isDeleting: (lecturer: Lecturer) => boolean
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
    columnHelper.accessor('employmentStatus', {
      id: 'employmentStatus',
      header: 'Status Kepegawaian',
      cell: ({ getValue }) => EMPLOYMENT_STATUS_LABELS[getValue()],
    }),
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
          detailHref={`/dashboard/lecturers/${row.original.id}`}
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

type LecturersTableProps = {
  lecturers: Lecturer[]
}

export default function LecturersTable({ lecturers }: LecturersTableProps) {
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

  const columns = createColumns({
    isDeleting: (l) => pendingDeletion.includes(l),
    onDeleteClicked: (l) => {
      lecturerDeleteDialogController.open(l)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={lecturers}
        emptyMessage="Belum ada dosen yang ditambahkan"
        testId="LecturersTable"
      />

      <DeleteDialog
        controller={lecturerDeleteDialogController}
        accessKey="displayName"
        entityName="dosen"
      />
    </>
  )
}
