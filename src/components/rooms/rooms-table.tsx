'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { RoomType, type Room } from '@/lib/rooms/room.types'
import RowActions from '../common/row-actions'
import { useDeleteRoom } from '@/lib/rooms/rooms.hook'
import { toast } from 'sonner'
import { useRef } from 'react'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { UpdateDialog, useUpdateDialog } from '../common/update-dialog'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import RoomForm from './room-form'

const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  [RoomType.classroom]: 'Ruang Kelas',
  [RoomType.lab]: 'Laboratorium',
  [RoomType.auditorium]: 'Auditorium',
  [RoomType.office]: 'Ruang Kantor',
  [RoomType.general]: 'Umum',
}

const columnHelper = createColumnHelper<DefaultTableFeatures, Room>()

const createColumns = ({
  isDeleting,
  onQuickUpdateClicked,
  onDeleteClicked,
}: {
  isDeleting: (room: Room) => boolean
  onQuickUpdateClicked?: (room: Room) => void
  onDeleteClicked?: (room: Room) => void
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

type RoomsTableProps = {
  rooms: Room[]
}

export default function RoomsTable({ rooms }: RoomsTableProps) {
  // Track room id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteRoom, pendingDeletion } = useDeleteRoom((room, data) => {
    const loadingToastId = pendingDeletionRecord.current[room.id]
    toast.dismiss(loadingToastId)
    if (data.data) {
      toast.success(`${room.name} berhasil dihapus`)
    }
    if (data.error) {
      toast.error(data.error.title, { description: data.error.detail })
    }
  })

  const roomDeleteDialogController = useDeleteDialog<Room>({
    onDeleted(room) {
      const toastId = toast.loading(`Menghapus ${room.name}...`)
      pendingDeletionRecord.current[room.id] = toastId
      deleteRoom(room)
    },
  })

  const roomUpdateDialogController = useUpdateDialog<Room>()

  const columns = createColumns({
    isDeleting: (room) => pendingDeletion.includes(room),
    onQuickUpdateClicked: (room) => {
      roomUpdateDialogController.open(room)
    },
    onDeleteClicked: (room) => {
      roomDeleteDialogController.open(room)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={rooms}
        emptyMessage="Belum ada ruangan yang ditambahkan"
        testId="RoomsTable"
      />

      <UpdateDialog
        controller={roomUpdateDialogController}
        title="Perbarui Ruangan"
      >
        {(room) => <RoomForm initialData={room} />}
      </UpdateDialog>

      <DeleteDialog
        controller={roomDeleteDialogController}
        accessKey="name"
        entityName="ruangan"
      />
    </>
  )
}
