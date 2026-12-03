'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { Role, type User } from '@/lib/users/user.types'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

const ROLE_LABELS: Record<Role, string> = {
  [Role.admin]: 'Admin',
  [Role.adminFaculty]: 'Admin Fakultas',
  [Role.adminProgram]: 'Admin Program Studi',
}

function formatRoles(roles: User['roles']): string {
  if (roles.length === 0) return '-'
  return Array.from(new Set(roles.map((r) => ROLE_LABELS[r.role]))).join(', ')
}

const columnHelper = createColumnHelper<DefaultTableFeatures, User>()

const columns = columnHelper.columns([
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
    header: 'Nama',
  }),
  columnHelper.accessor('email', {
    id: 'email',
    header: 'Email',
  }),
  columnHelper.accessor('roles', {
    id: 'roles',
    header: 'Role',
    cell: ({ getValue }) => formatRoles(getValue()),
  }),
  columnHelper.display({
    id: 'actions',
    cell: ({ row }) => (
      <RowActions
        label={row.original.name}
        detailHref={`/dashboard/users/${row.original.id}`}
      />
    ),
  }),
])

type UsersTableProps = {
  users: User[]
}

export default function UsersTable({ users }: UsersTableProps) {
  return (
    <DataTable
      columns={columns}
      data={users}
      emptyMessage="Belum ada pengguna yang ditambahkan"
      testId="UsersTable"
    />
  )
}
