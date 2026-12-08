'use client'

import { createColumnHelper } from '@tanstack/react-table'
import type { Staff } from '@/lib/staff/staff.types'
import { useDeleteStaff } from '@/lib/staff/staff.hook'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { UpdateDialog, useUpdateDialog } from '../common/update-dialog'
import { useRef } from 'react'
import { toast } from 'sonner'
import StaffForm from './staff-form'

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

function getUnitLabel(staff: Staff): string {
  if (staff.facultyId) return 'Fakultas'
  if (staff.programId) return 'Program Studi'
  return 'Universitas'
}

const columnHelper = createColumnHelper<DefaultTableFeatures, Staff>()

const createColumns = ({
  isDeleting,
  onQuickUpdateClicked,
  onDeleteClicked,
}: {
  isDeleting: (staffMember: Staff) => boolean
  onQuickUpdateClicked?: (staffMember: Staff) => void
  onDeleteClicked?: (staffMember: Staff) => void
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
      header: 'Nama',
    }),
    columnHelper.accessor((row) => getUnitLabel(row), {
      id: 'unit',
      header: 'Unit Kerja',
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
          detailHref={`/dashboard/staff/${row.original.id}`}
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

type StaffTableProps = {
  staff: Staff[]
}

export default function StaffTable({ staff }: StaffTableProps) {
  // Track staff id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteStaff, pendingDeletion } = useDeleteStaff(
    (staffMember, data) => {
      const loadingToastId = pendingDeletionRecord.current[staffMember.id]
      toast.dismiss(loadingToastId)
      if (data.data) {
        toast.success(`${staffMember.displayName} berhasil dihapus`)
      }
      if (data.error) {
        toast.error(data.error.title, { description: data.error.detail })
      }
    },
  )

  const staffDeleteDialogController = useDeleteDialog<Staff>({
    onDeleted(staffMember) {
      const toastId = toast.loading(`Menghapus ${staffMember.displayName}...`)
      pendingDeletionRecord.current[staffMember.id] = toastId
      deleteStaff(staffMember)
    },
  })

  const staffUpdateDialogController = useUpdateDialog<Staff>()

  const columns = createColumns({
    isDeleting: (staffMember) => pendingDeletion.includes(staffMember),
    onQuickUpdateClicked: (staffMember) => {
      staffUpdateDialogController.open(staffMember)
    },
    onDeleteClicked: (staffMember) => {
      staffDeleteDialogController.open(staffMember)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={staff}
        emptyMessage="Belum ada tenaga kependidikan yang ditambahkan"
        testId="StaffTable"
      />

      <UpdateDialog
        controller={staffUpdateDialogController}
        title="Perbarui Tenaga Kependidikan"
      >
        {(staffMember) => <StaffForm initialData={staffMember} />}
      </UpdateDialog>

      <DeleteDialog
        controller={staffDeleteDialogController}
        accessKey="displayName"
        entityName="tenaga kependidikan"
      />
    </>
  )
}
