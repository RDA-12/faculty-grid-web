import { useRooms } from '@/lib/rooms/rooms.hook'
import { RoomType, type Room } from '@/lib/rooms/room.types'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../../test/rtl-helper'
import RoomsCombobox from './rooms-combobox'

vi.mock('@/lib/rooms/rooms.hook', () => ({
  useRooms: vi.fn(),
}))

describe('RoomsCombobox', () => {
  const rooms: Room[] = Array.from({ length: 5 }, (_, index) => ({
    id: `${index}`,
    name: `Ruang ${index}`,
    buildingId: 'building-1',
    type: RoomType.classroom,
  }))
  const useRoomsMock = vi.fn().mockReturnValue({
    rooms: {
      data: rooms,
      pagination: {
        page: 1,
        pageSize: 5,
        total: 5,
      },
    },
  })

  beforeEach(() => {
    vi.mocked(useRooms).mockImplementation(useRoomsMock)
  })

  describe('Render', () => {
    it('should shows combobox input', () => {
      render(<RoomsCombobox />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih ruangan' }),
      ).toBeVisible()
    })

    it('should shows selected value in combobox input', async () => {
      const { user } = render(<RoomsCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih ruangan',
      })
      expect(comboboxEl).toBeVisible()

      await user.click(comboboxEl)
      await user.click(
        screen.getByRole('option', {
          name: rooms[0].name,
        }),
      )

      await waitFor(() => expect(comboboxEl).toHaveValue(rooms[0].name))
    })

    it('should show controlled value when provided', () => {
      render(<RoomsCombobox value={rooms[2]} />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih ruangan',
      })
      expect(comboboxEl).toHaveValue(rooms[2].name)
    })

    it('should show controlled value even when not present in fetched page', () => {
      const outsideValue: Room = {
        id: 'outside-id',
        name: 'Ruang Luar Halaman',
        buildingId: 'building-1',
        type: RoomType.lab,
      }
      render(<RoomsCombobox value={outsideValue} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih ruangan' }),
      ).toHaveValue(outsideValue.name)
    })

    it('should disable input and show spinner when isLoading is true', () => {
      render(<RoomsCombobox isLoading={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih ruangan' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should calls useRooms with correct search', async () => {
      const { user } = render(<RoomsCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih ruangan',
      })

      await user.type(comboboxEl, 'search')

      await waitFor(() =>
        expect(useRoomsMock).toHaveBeenLastCalledWith(undefined, {
          search: 'search',
        }),
      )
    })

    it('should calls onValueChange when selected room is changed', async () => {
      let changedRoom: Room | null | undefined
      const { user } = render(
        <RoomsCombobox
          onValueChange={(room) => {
            changedRoom = room
          }}
        />,
      )

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih ruangan',
      })
      await user.click(comboboxEl)

      await user.click(
        screen.getByRole('option', {
          name: rooms[0].name,
        }),
      )
      await waitFor(() => expect(changedRoom).toStrictEqual(rooms[0]))

      await user.click(comboboxEl)
      await user.click(
        screen.getByRole('option', {
          name: rooms[1].name,
        }),
      )
      await waitFor(() => expect(changedRoom).toStrictEqual(rooms[1]))

      await user.click(screen.getByRole('button', { name: /clear/i }))
      await waitFor(() => expect(changedRoom).toBeNull())
    })
  })
})
