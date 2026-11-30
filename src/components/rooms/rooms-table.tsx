'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { RoomType, type Room } from '@/lib/rooms/room.types'
import RowActions from '../common/row-actions'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'

const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  [RoomType.classroom]: 'Ruang Kelas',
  [RoomType.lab]: 'Laboratorium',
  [RoomType.auditorium]: 'Auditorium',
  [RoomType.office]: 'Ruang Kantor',
  [RoomType.general]: 'Umum',
}

const columnHelper = createColumnHelper<DefaultTableFeatures, Room>()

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
    header: 'Nama Ruangan',
  }),
  columnHelper.accessor('type', {
    id: 'type',
    header: 'Jenis Ruangan',
    cell: ({ getValue }) => ROOM_TYPE_LABELS[getValue()],
  }),
  columnHelper.display({
    id: 'actions',
    cell: ({ row }) => (
      <RowActions
        label={row.original.name}
        detailHref={`/dashboard/rooms/${row.original.id}`}
      />
    ),
  }),
])

type RoomsTableProps = {
  rooms: Room[]
}

export default function RoomsTable({ rooms }: RoomsTableProps) {
  return (
    <DataTable
      columns={columns}
      data={rooms}
      emptyMessage="Belum ada ruangan yang ditambahkan"
      testId="RoomsTable"
    />
  )
}
