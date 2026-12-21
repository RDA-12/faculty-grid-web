import { describe, expect, it } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import RoomTypeSelector from './room-type-selector'
import { RoomType } from '@/lib/rooms/room.types'

describe('RoomTypeSelector', () => {
  const labels = [
    'Ruang Kelas',
    'Laboratorium',
    'Auditorium',
    'Ruang Kantor',
    'Umum',
  ]

  describe('Render', () => {
    it('should render the select and all its options', async () => {
      const { user } = render(<RoomTypeSelector />)

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)

      for (const v of labels) {
        expect(screen.getByRole('option', { name: v })).toBeVisible()
      }
    })

    it('should render with controlled value', () => {
      render(<RoomTypeSelector value={RoomType.lab} />)

      expect(screen.getByText('Laboratorium')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should call onValueChange when a room type is selected', async () => {
      let lastValue: RoomType | undefined
      const { user } = render(
        <RoomTypeSelector
          onValueChange={(v) => {
            lastValue = v
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[0] }))
      expect(lastValue).toBe(RoomType.classroom)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[1] }))
      expect(lastValue).toBe(RoomType.lab)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[2] }))
      expect(lastValue).toBe(RoomType.auditorium)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[3] }))
      expect(lastValue).toBe(RoomType.office)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[4] }))
      expect(lastValue).toBe(RoomType.general)
    })

    it('should allow clearing selection to undefined when allowEmpty is true', async () => {
      const values: Array<RoomType | undefined> = []
      const { user } = render(
        <RoomTypeSelector
          allowEmpty
          value={RoomType.classroom}
          onValueChange={(v) => {
            values.push(v)
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      await user.click(selectEl)
      await user.click(
        screen.getByRole('option', { name: 'Semua jenis ruangan' }),
      )

      expect(values).toEqual([undefined])
    })
  })
})
