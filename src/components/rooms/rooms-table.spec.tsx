import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import RoomsTable from './rooms-table'
import { RoomType, type Room } from '@/lib/rooms/room.types'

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
})
