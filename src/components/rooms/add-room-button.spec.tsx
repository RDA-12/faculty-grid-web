import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddRoomButton from './add-room-button'

vi.mock('@/lib/rooms/rooms.action', () => ({
  createRoomAction: vi.fn(),
  updateRoomAction: vi.fn(),
}))

vi.mock('@/lib/buildings/buildings.hook', () => ({
  useBuildings: vi.fn().mockReturnValue({
    buildings: {
      data: [{ id: 'building-1', name: 'Gedung A' }],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useBuilding: vi.fn().mockReturnValue({
    building: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('AddRoomButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should shows add button', () => {
      render(<AddRoomButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should shows RoomForm when pressed', async () => {
      const { user } = render(<AddRoomButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah ruangan/i)).toBeVisible()
      expect(screen.getByTestId('RoomForm')).toBeVisible()
    })

    it('allows interaction with RoomForm', async () => {
      const { user } = render(<AddRoomButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const inputEl = screen.getByLabelText(/nama ruangan/i)
      await user.type(inputEl, 'Ruang 101')
      expect(inputEl).toHaveValue('Ruang 101')
    })
  })
})
