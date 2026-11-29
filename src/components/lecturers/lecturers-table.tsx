'use client'

import { createColumnHelper } from '@tanstack/react-table'
import {
  AcademicDegree,
  EmploymentStatus,
  type Lecturer,
} from '@/lib/lecturers/lecturer.types'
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

const columnHelper = createColumnHelper<DefaultTableFeatures, Lecturer>()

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
      />
    ),
  }),
])

type LecturersTableProps = {
  lecturers: Lecturer[]
}

export default function LecturersTable({ lecturers }: LecturersTableProps) {
  return (
    <DataTable
      columns={columns}
      data={lecturers}
      emptyMessage="Belum ada dosen yang ditambahkan"
      testId="LecturersTable"
    />
  )
}
