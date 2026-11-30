import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import RoomsTable from './rooms-table'
import { RoomType, type Room } from '@/lib/rooms/room.types'
import { deleteRoomAction, updateRoomAction } from '@/lib/rooms/rooms.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('@/lib/rooms/rooms.action', () => ({
  createRoomAction: vi.fn(),
  updateRoomAction: vi.fn(),
  deleteRoomAction: vi.fn(),
}))

vi.mock('@/lib/buildings/buildings.hook', () => ({
  useBuildings: vi.fn().mockReturnValue({
    buildings: {
      data: [
        {
          id: 'building-0',
          name: 'Gedung A',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useBuilding: vi.fn().mockReturnValue({
    building: {
      id: 'building-0',
      name: 'Gedung A',
    },
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('RoomsTable', () => {
  const ROOM_TYPE_LABELS: Record<RoomType, string> = {
    [RoomType.classroom]: 'Ruang Kelas',
    [RoomType.lab]: 'Laboratorium',
    [RoomType.auditorium]: 'Auditorium',
    [RoomType.office]: 'Ruang Kantor',
    [RoomType.general]: 'Umum',
  }

  const roomTypes = Object.values(RoomType)
  const rooms: Room[] = Array.from({ length: 10 }, (_, index) => ({
    id: `${index}`,
    name: `Ruang ${index}`,
    buildingId: `building-${index}`,
    type: roomTypes[index % roomTypes.length]!,
  }))

  async function deleteRoom(user: UserEvent, room: Room) {
    // open dropdown
    await user.click(
      screen.getByRole('button', {
        name: new RegExp(room.name, 'i'),
      }),
    )
    // click delete
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus ruangan/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())

    // click delete on dialog
    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<RoomsTable rooms={rooms} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /nama ruangan/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /jenis ruangan/i }),
      ).toBeVisible()
    })

    it('should shows correct data', () => {
      render(<RoomsTable rooms={rooms} />)

      for (const room of rooms) {
        const row = screen.getByRole('row', {
          name: new RegExp(room.name, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: room.name }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: ROOM_TYPE_LABELS[room.type] }),
        ).toBeInTheDocument()
      }
    })

    it('should shows empty text when rooms is empty', () => {
      render(<RoomsTable rooms={[]} />)

      expect(
        screen.getByText('Belum ada ruangan yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each room actions', () => {
      render(<RoomsTable rooms={rooms} />)

      for (const room of rooms) {
        expect(
          screen.getByRole('button', { name: new RegExp(room.name, 'i') }),
        ).toBeVisible()
      }
    })
  })

  describe('Interactions', () => {
    it('should open quick update dialog and call updateRoomAction keeping dialog open', async () => {
      vi.mocked(updateRoomAction).mockResolvedValueOnce({
        data: {
          ...rooms[0],
          name: 'Updated Ruang 0',
        },
      })
      const { user } = render(<RoomsTable rooms={rooms} />)

      await user.click(
        screen.getByRole('button', {
          name: new RegExp(rooms[0].name, 'i'),
        }),
      )
      await user.click(screen.getByRole('menuitem', { name: /update cepat/i }))

      const dialogEl = screen.getByRole('dialog', {
        name: /perbarui ruangan/i,
      })
      await waitFor(() => expect(dialogEl).toBeVisible())

      const inputEl = within(dialogEl).getByLabelText(/nama ruangan/i)
      expect(inputEl).toHaveValue(rooms[0].name)

      await user.clear(inputEl)
      await user.type(inputEl, 'Updated Ruang 0')
      await user.click(
        within(dialogEl).getByRole('button', {
          name: /perbarui ruangan/i,
        }),
      )

      await waitFor(() =>
        expect(updateRoomAction).toHaveBeenCalledExactlyOnceWith(rooms[0].id, {
          buildingId: rooms[0].buildingId,
          name: 'Updated Ruang 0',
          type: rooms[0].type,
        }),
      )

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Updated Ruang 0 berhasil diperbarui'),
        ).toBeVisible(),
      )
      expect(dialogEl).toBeVisible()
    })

    it('should calls deleteRoomAction when a room is deleted', async () => {
      const { user } = render(<RoomsTable rooms={rooms} />)

      await deleteRoom(user, rooms[0])

      await waitFor(() =>
        expect(deleteRoomAction).toHaveBeenCalledExactlyOnceWith(rooms[0].id),
      )
    })
  })

  describe('Side Effects', () => {
    it('should shows loading toast when one of rooms is deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteRoomAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<RoomsTable rooms={rooms} />)

      await deleteRoom(user, rooms[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${rooms[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).queryByText(`Menghapus ${rooms[0].name}...`),
        ).not.toBeInTheDocument(),
      )
    })

    it('should shows success toast when one of rooms is successfully deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteRoomAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<RoomsTable rooms={rooms} />)

      await deleteRoom(user, rooms[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${rooms[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(`${rooms[0].name} berhasil dihapus`),
        ).toBeVisible(),
      )
    })

    it('should shows error toast when one of rooms is failed to be deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteRoomAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<RoomsTable rooms={rooms} />)

      await deleteRoom(user, rooms[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${rooms[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({
          error: {
            status: 500,
            ...internalError.error,
          },
        })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(internalError.error.title),
        ).toBeVisible(),
      )
      await waitFor(() =>
        expect(
          within(toastEl).getByText(internalError.error.detail),
        ).toBeVisible(),
      )
    })
  })
})
