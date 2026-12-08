'use client'

import { createColumnHelper } from '@tanstack/react-table'
import type { Staff } from '@/lib/staff/staff.types'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import RowActions from '../common/row-actions'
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

function getUnitLabel(staff: Staff): string {
  if (staff.facultyId) return 'Fakultas'
  if (staff.programId) return 'Program Studi'
  return 'Universitas'
}

const columnHelper = createColumnHelper<DefaultTableFeatures, Staff>()

const columns = columnHelper.columns([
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
      />
    ),
  }),
])

type StaffTableProps = {
  staff: Staff[]
}

export default function StaffTable({ staff }: StaffTableProps) {
  return (
    <DataTable
      columns={columns}
      data={staff}
      emptyMessage="Belum ada tenaga kependidikan yang ditambahkan"
      testId="StaffTable"
    />
  )
}
